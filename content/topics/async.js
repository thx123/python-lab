export default {
  id: "async",
  label: "Async and await",
  group: "concurrency",
  title: "How do you wait for many things at once?",
  intro:
    "Programs spend much of their time waiting for networks and disks. With `asyncio`, one thread starts many jobs and works on whichever is ready.\n\nA job can give up its turn only at `await`, and does so if it has to wait there. Between two awaits, nothing else in the program runs.",
  docs: {
    label: "Coroutines and tasks",
    url: "https://docs.python.org/3/library/asyncio-task.html",
  },
  ideas: [
    {
      title: "async, await and run",
      text: "* `async def` :: makes a coroutine function\n* `await` :: waits for a result and lets other jobs run meanwhile\n* `asyncio.run(main())` :: starts it all, usually once per program",
      code: `import asyncio

async def fetch(name):
    await asyncio.sleep(0.1)
    return f"{name} is here"

async def main():
    print(await fetch("tea"))

asyncio.run(main())`,
      output: "tea is here",
    },
    {
      title: "Run jobs together with gather",
      text: "`gather` runs all its jobs at the same time, so the total wait is that of the slowest one. Results come back in the order you passed the jobs, not the order they finish.",
      code: `import asyncio

async def fetch(name, seconds):
    await asyncio.sleep(seconds)
    print("finished", name)
    return name

async def main():
    results = await asyncio.gather(fetch("slow", 0.2), fetch("fast", 0.1))
    print(results)

asyncio.run(main())`,
      output: "finished fast\nfinished slow\n['slow', 'fast']",
    },
    {
      title: "Fail together with TaskGroup",
      text: "The block ends once every task has. What if one fails?\n\n* `TaskGroup` :: cancels the others and raises an `ExceptionGroup`, which `except*` can handle\n* `gather` :: raises the first error, and the others keep running",
      code: `import asyncio

async def save(seconds):
    try:
        await asyncio.sleep(seconds)
        raise ValueError("disk full")
    except asyncio.CancelledError:
        print("cancelled")
        raise

async def main():
    try:
        async with asyncio.TaskGroup() as group:
            group.create_task(save(0.05))
            group.create_task(save(5))
    except* ValueError as errors:
        print(errors.exceptions)

asyncio.run(main())`,
      output: "cancelled\n(ValueError('disk full'),)",
    },
    {
      title: "Set limits",
      text: "* `asyncio.timeout(0.05)` :: cancels what takes too long\n* `asyncio.Semaphore(2)` :: lets only 2 jobs in at once, so that you don’t send a server a thousand requests together",
      code: `import asyncio

busy = most = 0

async def visit(limit):
    global busy, most
    async with limit:
        busy += 1
        most = max(most, busy)
        await asyncio.sleep(0.01)
        busy -= 1

async def main():
    limit = asyncio.Semaphore(2)
    await asyncio.gather(*(visit(limit) for _ in range(6)))
    print("at most", most, "at once")
    try:
        async with asyncio.timeout(0.05):
            await asyncio.sleep(5)
    except TimeoutError:
        print("too slow")

asyncio.run(main())`,
      output: "at most 2 at once\ntoo slow",
    },
  ],
  trace: {
    title: "Calling isn’t running",
    code: `import asyncio
log = []
async def work():
    log.append("ran")
    return 42
job = work()
kind = type(job).__name__
before = len(log)
answer = asyncio.run(job)`,
    steps: [
      { line: 2, note: "Nothing has happened yet.", state: { log: "[]" } },
      {
        line: 7,
        note: "Calling `work` only made a coroutine object.",
        state: { log: "[]", kind: "'coroutine'" },
      },
      {
        line: 8,
        note: "Its body still hasn’t started.",
        state: { log: "[]", before: "0" },
      },
      {
        line: 9,
        note: "The event loop runs it to the end. Inside other coroutines, `await` does this.",
        state: { log: "['ran']", answer: "42" },
      },
    ],
  },
  pitfalls: [
    {
      title: "One blocking call stops everyone",
      text: "`time.sleep`, `requests.get` and long calculations never give up their turn. Use an async version, or move the call to a thread with `await asyncio.to_thread(function)`.",
      code: `import asyncio, time

async def tick(log):
    await asyncio.sleep(0.01)
    log.append("tick")

async def main():
    log = []
    task = asyncio.create_task(tick(log))
    await asyncio.sleep(0)  # Let tick start.
    time.sleep(0.05)        # Nothing else can run now.
    log.append("blocked")
    await task
    print(log)

asyncio.run(main())`,
      output: "['blocked', 'tick']",
    },
    {
      title: "Awaiting one by one",
      text: "`await` in a loop runs the jobs one after another. The code is async, but no faster. Create tasks first, or use `gather`.",
      code: `import asyncio

async def job(name, log):
    log.append(f"start {name}")
    await asyncio.sleep(0.01)
    log.append(f"end {name}")

async def main():
    log = []
    for name in "ab":
        await job(name, log)
    print(log)

    log = []
    await asyncio.gather(job("a", log), job("b", log))
    print(log)

asyncio.run(main())`,
      output: "['start a', 'end a', 'start b', 'end b']\n['start a', 'start b', 'end a', 'end b']",
    },
  ],
  cards: [
    {
      id: "async-one-thread",
      front: "How does `asyncio` do many things at once with a single thread?",
      back: "Jobs give up their turn at `await`, usually while they wait for a network or a timer. The event loop then runs another job that is ready.",
    },
    {
      id: "async-gather-taskgroup",
      front: "How do `gather` and `TaskGroup` differ when one job fails?",
      back: "`gather` raises the first error, while the other jobs keep running. `TaskGroup` cancels the others, waits for them, then raises an `ExceptionGroup`.",
    },
    {
      id: "async-blocking",
      front: "What happens if a coroutine calls `time.sleep(5)`?",
      back: "The whole event loop stops for 5 seconds. Use `await asyncio.sleep(5)`, or `await asyncio.to_thread(...)` for blocking code that you can’t change.",
    },
    {
      id: "async-coroutine-object",
      front: "What does calling an `async def` function return?",
      back: "A coroutine object. Its body doesn’t run until you `await` it, wrap it in a task, or pass it to `asyncio.run`. If the body contains `yield`, you get an async generator instead, and read it with `async for`.",
    },
    {
      id: "async-semaphore",
      front: "How do you fetch 1,000 pages with at most 10 requests at once?",
      back: "Share one `asyncio.Semaphore(10)`, and put each request inside `async with limit:`. Then `gather` all the jobs.",
    },
  ],
  exercises: [
    {
      id: "async-order",
      kind: "predict",
      title: "Whose turn is it?",
      card: "async-one-thread",
      hints: ["A job runs without a break until its next `await`."],
      versions: [
        {
          code: `import asyncio

async def say(word, log):
    log.append(word)
    await asyncio.sleep(0)
    log.append(word.upper())

async def main():
    log = []
    await asyncio.gather(say("a", log), say("b", log))
    print(*log)

asyncio.run(main())`,
          choices: ["a b A B", "a A b B", "a b B A", "A B a b"],
          why: "Each job runs up to its `await`, then the other gets its turn.",
        },
        {
          code: `import asyncio

async def say(word, log):
    log.append(word)
    await asyncio.sleep(0)
    log.append(word.upper())

async def main():
    log = []
    await say("a", log)
    await say("b", log)
    print(*log)

asyncio.run(main())`,
          choices: ["a A b B", "a b A B", "a b B A", "b B a A"],
          why: "`await say(...)` waits for the whole job, and the second one doesn’t exist yet. There is nobody else to give the turn to.",
        },
      ],
    },
    {
      id: "async-forgotten",
      kind: "debug",
      title: "Slow or missing answers",
      card: "async-coroutine-object",
      hints: ["What does calling an `async def` function give you?"],
      versions: [
        {
          prompt:
            "`total(['tea', 'cake'])` should give 8, but it raises `TypeError`. Which line is wrong?",
          code: `import asyncio

async def price(item):
    await asyncio.sleep(0)
    return {"tea": 3, "cake": 5}[item]

async def total(items):
    prices = [price(item) for item in items]
    return sum(prices)`,
          line: 8,
          fix: "    prices = await asyncio.gather(*(price(item) for item in items))",
          otherFixes: { 9: "    return sum(await asyncio.gather(*prices))" },
          checks: [{ call: "asyncio.run(total(['tea', 'cake']))", want: "8" }],
          why: "The list held coroutine objects, not numbers. `[await price(item) for item in items]` also works, but asks for one price at a time.",
        },
        {
          prompt:
            "Both jobs should start before either ends. The log should be `['start a', 'start b', 'end a', 'end b']`, but it is `['start a', 'end a', 'start b', 'end b']`. Which line is wrong?",
          code: `import asyncio

async def load(name, log):
    log.append(f"start {name}")
    await asyncio.sleep(0)
    log.append(f"end {name}")

async def load_all():
    log = []
    jobs = [load(name, log) for name in "ab"]
    [await job for job in jobs]
    return log`,
          line: 11,
          fix: "    await asyncio.gather(*jobs)",
          otherFixes: { 10: '    jobs = [asyncio.create_task(load(name, log)) for name in "ab"]' },
          checks: [
            {
              call: "asyncio.run(load_all())",
              want: "['start a', 'start b', 'end a', 'end b']",
            },
          ],
          why: "A coroutine starts only when it is awaited, so the loop ran the first to its end. `gather` turns each into a task, and the tasks take turns.",
        },
      ],
    },
    {
      id: "write-run-all",
      kind: "code",
      title: "Run jobs with a limit",
      card: "async-semaphore",
      versions: [
        {
          hints: [
            "Which object lets only a few in at once?",
            "Every job must wait at the same gate. What starts them all together?",
          ],
          prompt:
            "`run_all(job, items, limit)` should run the job for every item, with at most `limit` at once, and return the results in order. `measure` returns those results, and how many jobs ran at the same time.",
          code: `import asyncio

busy = most = 0

async def double(n):
    global busy, most
    busy += 1
    most = max(most, busy)
    await asyncio.sleep(0)
    busy -= 1
    return n * 2

def measure(limit):
    global most
    most = 0
    results = asyncio.run(run_all(double, [1, 2, 3, 4], limit))
    return results, most

async def run_all(job, items, limit):
    gate = «asyncio.Semaphore(limit)»

    async def run(item):
        async with «gate»:
            return await job(item)

    return await «asyncio.gather»(*(run(item) for item in items))`,
          example: `print(measure(2))`,
          checks: [
            { call: "measure(2)", want: "([2, 4, 6, 8], 2)" },
            { call: "measure(3)", want: "([2, 4, 6, 8], 3)" },
            { call: "measure(10)", want: "([2, 4, 6, 8], 4)" },
          ],
          why: "Every job is created at once, but only `limit` of them get through the semaphore. One job after another would give the right results too, but `measure` would show 1.",
        },
        {
          hints: [
            "A coroutine doesn’t run until you do what with it?",
            "`asyncio.timeout` raises its error where its block ends.",
          ],
          prompt:
            "`first_or(job, seconds, default)` should wait for `job` and return its result, or `default` if that takes longer than `seconds`. If the job raises some other error, that should go to the caller.",
          code: `import asyncio

async def broken():
    raise ValueError("no such page")

async def first_or(job, seconds, default):
    try:
        async with «asyncio.timeout(seconds)»:
            return «await job»
    except «TimeoutError»:
        return default`,
          example: `print(asyncio.run(first_or(asyncio.sleep(0, "on time"), 1, "late")))`,
          checks: [
            {
              call: "asyncio.run(first_or(asyncio.sleep(0, 'on time'), 1, 'late'))",
              want: "'on time'",
            },
            {
              call: "asyncio.run(first_or(asyncio.sleep(0.05, 'on time'), 0.01, 'late'))",
              want: "'late'",
            },
            {
              call: "asyncio.run(first_or(asyncio.sleep(0.03, 'on time'), 1, 'late'))",
              want: "'on time'",
            },
            { call: "asyncio.run(first_or(broken(), 1, 'late'))", raises: "ValueError" },
          ],
          why: "The timeout cancels the job and raises `TimeoutError` where the block ends. `asyncio.wait_for(job, seconds)` does the same in a single call. A `TimeoutError` that the job itself raises is caught here too.",
        },
      ],
    },
  ],
};
