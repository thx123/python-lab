export default {
  id: "streams",
  label: "Streams and websockets",
  group: "concurrency",
  title: "How do you handle data that keeps coming?",
  intro:
    "Prices, chat messages and answers from an AI arrive in pieces over time. An async generator hands each piece on as soon as it arrives, instead of collecting everything first.\n\nThe hard parts are the same everywhere: pieces that aren’t whole messages, readers that are too slow, and connections that break.",
  docs: {
    label: "websockets: getting started",
    url: "https://websockets.readthedocs.io/en/stable/intro/tutorial1.html",
  },
  ideas: [
    {
      title: "Produce and read a stream",
      text: "`yield` inside `async def` makes an async generator. Read it with `async for`. Other jobs can run while it waits for the next item.",
      code: `import asyncio

async def prices():
    for price in [101, 99, 102]:
        await asyncio.sleep(0.01)
        yield price

async def main():
    async for price in prices():
        print("got", price)

asyncio.run(main())`,
      output: "got 101\ngot 99\ngot 102",
    },
    {
      title: "Slow the producer down with a queue",
      text: "A queue connects two jobs that work at different speeds. With `maxsize`, `put` waits while the queue is full, so a fast producer can’t fill the memory. This is called backpressure.\n\nThis queue has room for one item. `b` goes in as soon as `a` is taken out. `c` has to wait until `b` is.",
      code: `import asyncio

async def produce(queue):
    for item in "abc":
        await queue.put(item)
        print("put", item)
    await queue.put(None)  # Nothing more will come.

async def main():
    queue = asyncio.Queue(maxsize=1)
    async with asyncio.TaskGroup() as group:
        group.create_task(produce(queue))
        while True:
            item = await queue.get()
            if item is None:
                break
            await asyncio.sleep(0.01)
            print("used", item)

asyncio.run(main())`,
      output: "put a\nput b\nused a\nput c\nused b\nused c",
    },
    {
      title: "Talk over a websocket",
      text: "* **HTTP** :: answers a request\n* **websocket** :: stays open, and both sides can send at any time. It keeps messages whole.\n\nThe `async for` ends when the connection closes normally. This needs a server, and the `websockets` package.",
      language: "desktop",
      needs: "websockets",
      code: `import asyncio
from websockets.asyncio.client import connect
from websockets.asyncio.server import serve

async def shout(socket):  # The server runs this for each client.
    async for message in socket:
        await socket.send(message.upper())

async def main():
    async with serve(shout, "localhost", 8765):
        async with connect("ws://localhost:8765") as socket:
            await socket.send("hello")
            print(await socket.recv())

asyncio.run(main())`,
      output: "HELLO",
    },
    {
      title: "Connect again, more slowly each time",
      text: "Connections break. Wait longer after each failure, so that you don’t flood a server that is struggling. In real code, also add [[a random bit | So that clients don’t all return at once.]] to each wait.",
      code: `import asyncio

tries = 0

async def connect():  # Works the third time.
    global tries
    tries += 1
    if tries < 3:
        raise ConnectionError
    return "connected"

async def main():
    wait = 0.01
    while True:
        try:
            return await connect()
        except ConnectionError:
            print("wait", wait)
            await asyncio.sleep(wait)
            wait = min(wait * 2, 1)

print(asyncio.run(main()))`,
      output: "wait 0.01\nwait 0.02\nconnected",
    },
  ],
  trace: {
    title: "Pieces aren’t messages",
    code: `rest = ""
*lines, rest = (rest + "hel").split("\\n")
first = lines
*lines, rest = (rest + "lo\\nwor").split("\\n")
second = lines
*lines, rest = (rest + "ld\\n").split("\\n")`,
    steps: [
      {
        line: 2,
        note: "A plain network connection cuts data anywhere. This piece has no line end, so it waits in `rest`.",
        state: { lines: "[]", rest: "'hel'" },
      },
      {
        line: 4,
        note: "The next piece finishes one line and starts another.",
        state: { lines: "['hello']", rest: "'wor'" },
      },
      {
        line: 6,
        note: "Now the second line is complete, and nothing is left over.",
        state: { lines: "['world']", rest: "''" },
      },
    ],
  },
  pitfalls: [
    {
      title: "A queue without a limit",
      text: "By default a queue takes everything. If the reader falls behind, it grows until memory runs out. Set `maxsize`, then decide whether to wait, drop old items or disconnect.",
      code: `import asyncio

queue = asyncio.Queue()
for number in range(1000):
    queue.put_nowait(number)
print(queue.qsize())
print(queue.full())

small = asyncio.Queue(maxsize=1)
small.put_nowait("a")
small.put_nowait("b")`,
      output: "1000\nFalse",
      error: "asyncio.queues.QueueFull",
    },
    {
      title: "Leaving a stream early",
      text: "After a `break`, an async generator stays paused, and its cleanup runs at some later time. `aclosing` closes it when the block ends.",
      code: `import asyncio
from contextlib import aclosing

async def lines():
    try:
        yield "first"
        yield "second"
    finally:
        print("closed")

async def main():
    async with aclosing(lines()) as stream:
        async for line in stream:
            print(line)
            break
    print("after")

asyncio.run(main())`,
      output: "first\nclosed\nafter",
    },
  ],
  cards: [
    {
      id: "stream-backpressure",
      front: "What is backpressure, and how does `asyncio.Queue` give it to you?",
      back: "A slow reader makes a fast producer wait. With `maxsize` set, `await queue.put(item)` waits until there is room.",
    },
    {
      id: "stream-transport",
      front: "Polling, server sent events or a websocket: when do you use each?",
      back: "Polling when updates are rare or can be late. Server sent events when only the server talks, such as an answer that appears word by word. A websocket when both sides talk, such as chat or games.",
    },
    {
      id: "stream-chunks",
      front: "Why can’t you treat each chunk from a TCP connection as one message?",
      back: "TCP is a stream of bytes, so a chunk can hold part of a message or several. Keep what is unfinished and add the next chunk to it. Websockets do this for you.",
    },
    {
      id: "stream-reconnect",
      front:
        "A server restarts and 10,000 clients lose their connection. How should they reconnect?",
      back: "Each waits longer after every failure, up to a limit, plus a random amount. Then they ask for what they missed, for example everything after the last message they saw.",
    },
  ],
  exercises: [
    {
      id: "read-chunks",
      kind: "predict",
      title: "What is left over?",
      card: "stream-chunks",
      hints: ["`split` always returns one item more than there are separators."],
      versions: [
        {
          code: `*lines, rest = "one\\ntwo\\nth".split("\\n")
print(lines, repr(rest))`,
          choices: [
            "['one', 'two'] 'th'",
            "['one', 'two', 'th'] ''",
            "['one'] 'two'",
            "['one', 'two'] ''",
          ],
          why: "The last item is whatever came after the final line end. Here that is half a line.",
        },
        {
          code: `*lines, rest = "one\\ntwo\\n".split("\\n")
print(lines, repr(rest))`,
          choices: [
            "['one', 'two'] ''",
            "['one'] 'two'",
            "['one', 'two', ''] ''",
            "['one', 'two'] '\\\\n'",
          ],
          why: "The data ends with a line end, so the last item is an empty string and both lines are complete.",
        },
      ],
    },
    {
      id: "stream-lost-data",
      kind: "debug",
      title: "Data that goes missing",
      card: "stream-chunks",
      versions: [
        {
          hints: ["What happens to the end of the previous chunk?"],
          prompt:
            "`list(messages(['he', 'llo\\n']))` should be `['hello']`, but it is `['llo']`. Which line is wrong?",
          code: `def messages(chunks):
    rest = ""
    for chunk in chunks:
        *lines, rest = chunk.split("\\n")
        yield from lines`,
          line: 4,
          fix: `        *lines, rest = (rest + chunk).split("\\n")`,
          checks: [
            { call: "list(messages(['he', 'llo\\n']))", want: "['hello']" },
            { call: "list(messages(['a\\nb', '\\n']))", want: "['a', 'b']" },
          ],
          why: "Each new chunk replaced the unfinished line. It must be added to it.",
        },
        {
          hints: ["Which values count as false?"],
          prompt:
            "`read_all(['a', '', 'b'])` should return all three items, but it returns only `['a']`. Which line is wrong?",
          code: `import asyncio

async def read_all(items):
    queue = asyncio.Queue()
    for item in [*items, None]:
        queue.put_nowait(item)
    seen = []
    while True:
        item = await queue.get()
        if not item:
            break
        seen.append(item)
    return seen`,
          line: 10,
          fix: "        if item is None:",
          checks: [{ call: "asyncio.run(read_all(['a', '', 'b']))", want: "['a', '', 'b']" }],
          why: "`None` marks the end of the queue, but an empty string counts as false too. Test for the marker itself. Python 3.13 and later also have `queue.shutdown()`, which needs no marker.",
        },
      ],
    },
    {
      id: "write-stream",
      kind: "code",
      title: "Handle part of a stream",
      card: "stream-reconnect",
      versions: [
        {
          hints: [
            "When is a batch ready to hand over?",
            "What is still in `batch` when the stream ends?",
          ],
          prompt:
            "`batches(stream, size)` should collect the items of a stream into lists of `size`. The last list can be shorter.",
          code: `import asyncio

async def numbers(count):
    for number in range(count):
        await asyncio.sleep(0)
        yield number

async def collect(stream):
    return [item async for item in stream]

async def batches(stream, size):
    batch = []
    async for item in stream:
        batch.append(item)
        if «len(batch) == size»:
            yield batch
            batch = «[]»
    if «batch»:
        yield batch`,
          example: `print(asyncio.run(collect(batches(numbers(5), 2))))`,
          checks: [
            {
              call: "asyncio.run(collect(batches(numbers(5), 2)))",
              want: "[[0, 1], [2, 3], [4]]",
            },
            { call: "asyncio.run(collect(batches(numbers(4), 2)))", want: "[[0, 1], [2, 3]]" },
            {
              call: "asyncio.run(collect(batches(numbers(5), 3)))",
              want: "[[0, 1, 2], [3, 4]]",
            },
            { call: "asyncio.run(collect(batches(numbers(0), 2)))", want: "[]" },
          ],
          why: "Start a new list after each `yield`. `batch.clear()` would also empty the list that the reader just received.",
        },
        {
          hints: [
            "`attempt` starts at 0. What is it on the last try?",
            "`2**attempt` is 1, then 2, then 4.",
          ],
          prompt:
            "`retry(connect, tries)` should wait 0.01 seconds after the first failure, then twice as long each time. If the last try fails, its error should go to the caller. `measure` returns the waits that `retry` asks for.",
          code: `import asyncio

def flaky(failures):  # Makes a connect that fails this many times.
    left = failures

    async def connect():
        nonlocal left
        if left > 0:
            left -= 1
            raise ConnectionError
        return "connected"

    return connect

def measure(failures, tries):
    waits = []

    async def note(seconds):  # Takes the place of asyncio.sleep.
        waits.append(seconds)

    asyncio.run(retry(flaky(failures), tries, note))
    return waits

async def retry(connect, tries, sleep=asyncio.sleep):
    for attempt in range(tries):
        try:
            return await connect()
        except ConnectionError:
            if «attempt == tries - 1»:
                raise
            await sleep(«0.01 * 2**attempt»)`,
          example: `print(asyncio.run(retry(flaky(2), 3)))
print(measure(2, 3))`,
          checks: [
            { call: "asyncio.run(retry(flaky(0), 1))", want: "'connected'" },
            { call: "asyncio.run(retry(flaky(2), 3))", want: "'connected'" },
            { call: "measure(3, 4)", want: "[0.01, 0.02, 0.04]" },
            { call: "asyncio.run(retry(flaky(3), 3))", raises: "ConnectionError" },
            { call: "asyncio.run(retry(flaky(1), 1))", raises: "ConnectionError" },
          ],
          why: "A bare `raise` passes the original error on. There is no point in waiting after the last try.",
        },
      ],
    },
  ],
};
