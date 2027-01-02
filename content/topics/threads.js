export default {
  id: "threads",
  label: "Threads and processes",
  group: "concurrency",
  title: "Which kind of concurrency fits?",
  intro:
    "It depends on what your program spends its time on.\n\n* `asyncio` :: for many waits, with libraries that support it\n* **threads** :: for waits in ordinary blocking code\n* **processes** :: for heavy calculation\n\nThe reason is the GIL. In the usual build of Python, only one thread at a time runs Python code. A thread that waits for a network or a disk lets the others go on.\n\nA browser can’t start threads, so run the examples here on your computer.",
  docs: {
    label: "concurrent.futures",
    url: "https://docs.python.org/3/library/concurrent.futures.html",
  },
  ideas: [
    {
      title: "Threads for blocking waits",
      text: "A pool keeps a few threads and hands them work. `pool.map` returns the results in order. This suits libraries without an async version, such as `requests`.",
      language: "desktop",
      code: `import time
from concurrent.futures import ThreadPoolExecutor

def fetch(name):
    time.sleep(0.5)  # Stands for a slow request.
    return name.upper()

start = time.perf_counter()
with ThreadPoolExecutor(max_workers=3) as pool:
    print(list(pool.map(fetch, ["a", "b", "c"])))
seconds = time.perf_counter() - start
print("one wait, not three:", seconds < 1.2)`,
      output: "['A', 'B', 'C']\none wait, not three: True",
    },
    {
      title: "Processes for calculation",
      text: "Each process has its own Python and its own GIL, so they use several cores. Arguments and results are copied between them, so send little and compute much. The `__main__` check stops each new process from starting more.",
      language: "desktop",
      code: `from concurrent.futures import ProcessPoolExecutor

def sum_squares(limit):
    total = 0
    for number in range(limit):
        total += number**2
    return total

if __name__ == "__main__":
    with ProcessPoolExecutor(max_workers=2) as pool:
        print(list(pool.map(sum_squares, [10, 1000])))`,
      output: "[285, 332833500]",
    },
    {
      title: "Protect shared data with a lock",
      text: "`total += 1` reads, adds and writes. Another thread can get in between, and an update is lost. `with lock` lets one thread through at a time.",
      language: "desktop",
      code: `import threading

total = 0
lock = threading.Lock()

def add():
    global total
    for _ in range(10_000):
        with lock:
            total += 1

threads = [threading.Thread(target=add) for _ in range(4)]
for thread in threads:
    thread.start()
for thread in threads:
    thread.join()
print(total)`,
      output: "40000",
    },
    {
      title: "Share by passing messages",
      text: "`queue.Queue` has its own lock. Threads that pass work through it need no other shared data, which is easier to get right than locks.",
      language: "desktop",
      code: `import threading
from queue import Queue

jobs, results = Queue(), Queue()

def work():
    while True:
        number = jobs.get()
        if number is None:  # Nothing more will come.
            break
        results.put(number**2)

thread = threading.Thread(target=work)
thread.start()
for number in [2, 3, None]:
    jobs.put(number)
thread.join()
print(results.get())
print(results.get())`,
      output: "4\n9",
    },
  ],
  trace: {
    title: "A future is a result that comes later",
    code: `from concurrent.futures import Future
future = Future()
early = future.done()
future.set_result(42)
late = future.done()
answer = future.result()`,
    steps: [
      {
        line: 3,
        note: "`pool.submit` gives you one of these at once, before the work is done.",
        state: { early: "False" },
      },
      {
        line: 5,
        note: "A worker stores the result, and the future is done.",
        state: { early: "False", late: "True" },
      },
      {
        line: 6,
        note: "`result` returns it. If the work isn’t done yet, `result` waits.",
        state: { answer: "42" },
      },
    ],
  },
  pitfalls: [
    {
      title: "Errors hide in the future",
      text: "An error in a worker isn’t printed. It is raised only when you call `result`, or read the results of `pool.map`. Always do one of them.",
      language: "desktop",
      code: `from concurrent.futures import ThreadPoolExecutor

with ThreadPoolExecutor() as pool:
    future = pool.submit(int, "x")
print("no error yet")
future.result()`,
      output: "no error yet",
      error: "ValueError: invalid literal for int() with base 10: 'x'",
    },
    {
      title: "Waiting for a lock you already have",
      text: "* `Lock` :: can’t be taken twice, not even by the same thread. Without `blocking=False`, this would wait forever.\n* `RLock` :: can be taken again by the thread that has it\n\nTwo threads that take two locks in opposite orders also wait forever. Always take locks in the same order.",
      code: `import threading

lock = threading.Lock()
with lock:
    print(lock.acquire(blocking=False))

again = threading.RLock()
with again:
    print(again.acquire(blocking=False))
    again.release()  # Once for each time you took it.`,
      output: "False\nTrue",
    },
  ],
  cards: [
    {
      id: "gil",
      front: "What is the GIL, and when does it matter?",
      back: "A lock that lets one thread at a time run Python code. It doesn’t slow down waiting, but threads won’t speed up calculation in Python code. Python 3.14 also has an optional build without it.",
    },
    {
      id: "pick-concurrency",
      front: "`asyncio`, threads or processes?",
      back: "`asyncio` for many waits with async libraries. Threads for waits in blocking code. Processes for calculation that should use several cores.",
    },
    {
      id: "race-condition",
      front: "Is `count += 1` safe from several threads? Doesn’t the GIL protect it?",
      back: "No. It reads, adds and writes, and another thread can run between those steps. Use a lock or a queue.",
    },
    {
      id: "deadlock",
      front: "What is a deadlock, and how do you avoid it?",
      back: "Threads wait for each other’s locks forever. Take locks in the same order everywhere, hold them briefly, or pass messages through a queue instead.",
    },
    {
      id: "future-errors",
      front: "Where does an exception from `pool.submit(work)` go?",
      back: "Into the future. `future.result()` raises it. If nobody calls that, the error is lost.",
    },
  ],
  exercises: [
    {
      id: "pick-worker",
      kind: "predict",
      title: "Threads, processes or asyncio?",
      card: "pick-concurrency",
      hints: ["Is the program waiting, or calculating?"],
      versions: [
        {
          prompt:
            "You download 200 files with a library that has only blocking calls. What is the simplest way to speed it up?",
          choices: [
            "A pool of threads",
            "A pool of processes",
            "Call it from async def",
            "Nothing helps, because of the GIL",
          ],
          why: "The time goes to waiting, and a waiting thread releases the GIL. `async def` alone changes nothing, because the call still blocks.",
        },
        {
          prompt:
            "A loop in plain Python scores 10 million chess positions. You have 8 cores and the usual build of Python. What speeds it up?",
          choices: ["A pool of processes", "A pool of threads", "asyncio.gather", "A Semaphore(8)"],
          why: "This is calculation, so threads would take turns with the GIL. Each process has its own.",
        },
      ],
    },
    {
      id: "hidden-future",
      kind: "debug",
      title: "The job that failed quietly",
      card: "future-errors",
      hints: ["When does a future raise the error of its job?"],
      versions: [
        {
          prompt:
            "The job `bad` failed, so `finish([good, bad])` should raise its `ValueError`. It returns `'all is well'`. Which line is wrong?",
          code: `from concurrent.futures import Future

good, bad = Future(), Future()
good.set_result(1)
bad.set_exception(ValueError("disk full"))

def finish(futures):
    for future in futures:
        future.done()
    return "all is well"`,
          example: `try:
    print(finish([good, bad]))
except ValueError as error:
    print("ValueError:", error)`,
          line: 9,
          fix: "        future.result()",
          checks: [
            { call: "finish([good])", want: "'all is well'" },
            { call: "finish([good, bad])", raises: "ValueError" },
          ],
          why: "A job that failed is also done. Only `result` raises the error.",
        },
        {
          prompt:
            "`errors([good, bad, stopped])` should return the messages of the jobs that failed: `['disk full']`. A job that was stopped doesn’t count, but this raises `CancelledError`. Which line is wrong?",
          hints: ["Which jobs does the `if` keep, and which should it keep?"],
          code: `from concurrent.futures import Future

good, bad, stopped = Future(), Future(), Future()
good.set_result(1)
bad.set_exception(ValueError("disk full"))
stopped.cancel()

def errors(futures):
    return [str(f.exception()) for f in futures if f.cancelled()]`,
          line: 9,
          fix: "    return [str(f.exception()) for f in futures if not f.cancelled() and f.exception()]",
          checks: [
            { call: "errors([good, bad, stopped])", want: "['disk full']" },
            { call: "errors([good, bad])", want: "['disk full']" },
            { call: "errors([good])", want: "[]" },
          ],
          why: "Cancelled means that the job never ran. `exception` returns the error, or `None` if the job succeeded. For a cancelled job it raises `CancelledError`, so leave those out first.",
        },
      ],
    },
    {
      id: "write-split-work",
      kind: "code",
      title: "Divide the work, join the results",
      card: "gil",
      versions: [
        {
          hints: [
            "`extra` items are left over. Which parts get one more?",
            "Where does the next part start?",
          ],
          prompt:
            "`split(items, parts)` prepares a list for several processes. It should return `parts` lists in order. Their lengths differ by at most one, with the longer ones first.",
          code: `def split(items, parts):
    size, extra = divmod(len(items), parts)  # The size of a part, and what is left over.
    result, start = [], 0
    for number in range(parts):
        end = start + size
        if «number < extra»:
            end += 1
        result.append(items[start:end])
        start = «end»
    return result`,
          example: `print(split([1, 2, 3, 4, 5], 2))`,
          checks: [
            { call: "split([1, 2, 3, 4, 5], 2)", want: "[[1, 2, 3], [4, 5]]" },
            { call: "split([1, 2, 3, 4, 5, 6, 7], 3)", want: "[[1, 2, 3], [4, 5], [6, 7]]" },
            { call: "split([1, 2, 3, 4, 5], 3)", want: "[[1, 2], [3, 4], [5]]" },
            { call: "split([1, 2, 3, 4], 2)", want: "[[1, 2], [3, 4]]" },
            { call: "split([1], 2)", want: "[[1], []]" },
          ],
          why: "The first `extra` parts take one item more. A few large parts cost less copying between processes than many small ones.",
        },
        {
          hints: ["Which method of a `Counter` adds the counts of another dict?"],
          prompt:
            "Several workers each counted words in a part of a text. `merge(counts)` should add up their dicts.",
          code: `from collections import Counter


def merge(counts):
    total = Counter()
    for count in counts:
        «total.update(count)»
    return dict(total)`,
          example: `print(merge([{"a": 1}, {"a": 2, "b": 1}]))`,
          checks: [
            { call: "merge([{'a': 1}, {'a': 2, 'b': 1}])", want: "{'a': 3, 'b': 1}" },
            { call: "merge([])", want: "{}" },
          ],
          why: "`update` on a `Counter` adds, while on a plain dict it replaces. Each worker keeps its own count, so nobody needs a lock. Only one thread joins them at the end.",
        },
      ],
    },
  ],
};
