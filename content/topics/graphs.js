export default {
  id: "graphs",
  label: "Trees and graphs",
  group: "patterns",
  title: "How do you explore what is connected?",
  intro:
    "Maps, mazes, file folders and package dependencies are all graphs: things, and links between them. A tree is a connected graph without circles.\n\n* **breadth first** :: visits near things before far ones, so it finds the path with the fewest links\n* **depth first** :: follows one path to its end\n\nBoth need to remember where they have been.",
  docs: { label: "graphlib", url: "https://docs.python.org/3/library/graphlib.html" },
  ideas: [
    {
      title: "Breadth first, with a queue",
      text: "Take from the front of a `deque` and add neighbors at the back. The first time you reach a thing, you got there by the fewest links.",
      code: `from collections import deque

def distances(graph, start):
    steps = {start: 0}
    queue = deque([start])
    while queue:
        place = queue.popleft()
        for near in graph[place]:
            if near not in steps:
                steps[near] = steps[place] + 1
                queue.append(near)
    return steps

graph = {"a": ["b", "c"], "b": ["d"], "c": ["d"], "d": ["a"]}
print(distances(graph, "a"))`,
      output: "{'a': 0, 'b': 1, 'c': 1, 'd': 2}",
    },
    {
      title: "Depth first, with recursion",
      text: "Visit a thing, then everything behind each neighbor before the next one. A function can call itself, which is called recursion. Here `group` calls `group` for each neighbor that it hasn’t seen.\n\nThis suits questions about whole branches or groups. For very deep graphs, use a list as a stack, because Python limits recursion to about 1,000 calls.",
      code: `def group(graph, start, seen=None):
    seen = set() if seen is None else seen
    seen.add(start)
    for near in graph[start]:
        if near not in seen:
            group(graph, near, seen)
    return seen

friends = {"ann": ["bob"], "bob": ["ann", "eve"], "eve": ["bob"], "joe": []}
print(sorted(group(friends, "ann")))`,
      output: "['ann', 'bob', 'eve']",
    },
    {
      title: "Trees need no memory",
      text: "If you only go from parent to child, there is one way to each node, so you never meet it twice. Most answers combine the answers of the children, with a simple one for an empty tree.",
      code: `from dataclasses import dataclass

@dataclass
class Node:
    value: int
    left: "Node | None" = None
    right: "Node | None" = None

def depth(node):
    if node is None:
        return 0
    return 1 + max(depth(node.left), depth(node.right))

def in_order(node):
    if node is None:
        return []
    return in_order(node.left) + [node.value] + in_order(node.right)

tree = Node(5, Node(2, Node(1)), Node(8))
print(depth(tree))
print(in_order(tree))`,
      output: "3\n[1, 2, 5, 8]",
    },
    {
      title: "What must come first",
      text: "A topological order puts each thing after everything it depends on. `graphlib` does this, and raises `CycleError` when things depend on each other in a circle.\n\nTo find a circle yourself, mark a thing as active while you follow what it needs, and as done afterward. If you meet an active one again, you went in a circle.",
      code: `from graphlib import CycleError, TopologicalSorter

needs = {"serve": ["bake"], "bake": ["mix"], "mix": ["shop"]}
print(list(TopologicalSorter(needs).static_order()))

try:
    list(TopologicalSorter({"a": ["b"], "b": ["a"]}).static_order())
except CycleError:
    print("a circle")`,
      output: "['shop', 'mix', 'bake', 'serve']\na circle",
    },
  ],
  trace: {
    title: "A search spreads out",
    code: `from collections import deque
graph = {"a": ["b", "c"], "b": ["d"], "c": ["d"], "d": []}
seen = ["a"]
queue = deque(seen)
while queue:
    place = queue.popleft()
    new = [n for n in graph[place] if n not in seen]
    seen += new
    queue += new
    waiting = list(queue)`,
    steps: [
      {
        line: 10,
        note: "From `a`, both neighbors are new. They wait in the queue.",
        state: { place: "'a'", seen: "['a', 'b', 'c']", waiting: "['b', 'c']" },
      },
      {
        line: 10,
        note: "`b` leads to `d`, which goes behind `c`.",
        state: { place: "'b'", seen: "['a', 'b', 'c', 'd']", waiting: "['c', 'd']" },
      },
      {
        line: 10,
        note: "`c` also leads to `d`, but `d` has been seen.",
        state: { place: "'c'", waiting: "['d']" },
      },
      {
        line: 10,
        note: "The queue is empty, so the search is over.",
        state: { place: "'d'", waiting: "[]" },
      },
    ],
  },
  pitfalls: [
    {
      title: "Marking too late",
      text: "Mark a thing as seen when you add it to the queue, not when you take it out. Otherwise it is added once for each link that leads to it.",
      code: `from collections import deque

def visits(graph, mark_early):
    queue, seen, order = deque(["a"]), {"a"}, []
    while queue:
        place = queue.popleft()
        seen.add(place)
        order.append(place)
        for near in graph[place]:
            if near not in seen:
                queue.append(near)
                if mark_early:
                    seen.add(near)
    return order

graph = {"a": ["b", "c"], "b": ["d"], "c": ["d"], "d": []}
print(visits(graph, mark_early=True))
print(visits(graph, mark_early=False))`,
      output: "['a', 'b', 'c', 'd']\n['a', 'b', 'c', 'd', 'd']",
    },
    {
      title: "Leaving the grid at the wrong side",
      text: "A grid is a graph whose neighbors you compute. In Python, index `-1` is the last item, so a step off the top or left lands on the other side without an error. Check both limits.",
      code: `grid = ["abc", "def", "ghi"]

def near(row, column):
    for r, c in [(row - 1, column), (row + 1, column), (row, column - 1), (row, column + 1)]:
        if 0 <= r < len(grid) and 0 <= c < len(grid[0]):
            yield grid[r][c]

print(grid[-1][0])
print(list(near(0, 0)))`,
      output: "g\n['d', 'b']",
    },
  ],
  cards: [
    {
      id: "bfs-or-dfs",
      front: "Breadth first or depth first?",
      back: "Breadth first for the shortest path or the nearest match. Depth first for whole groups, circles, trees and trying every option. Both take O(nodes + links).",
    },
    {
      id: "weighted-path",
      front: "How do you find the shortest path when links have different lengths?",
      back: "Dijkstra’s algorithm. Use a heap of `(distance, place)` instead of a queue, and always go on from the nearest. No length may be negative.",
    },
    {
      id: "topological-order",
      front: "What is a topological order for?",
      back: "Putting tasks in an order where each comes after what it needs, such as builds, courses and migrations. None exists if there is a circle.",
    },
    {
      id: "visited-set",
      front: "Why does a graph search need a set of what it has seen, and a tree search not?",
      back: "A graph can have circles and several ways to the same place, so the search could go on forever or repeat work. A tree has one way to each node.",
    },
  ],
  exercises: [
    {
      id: "read-search-order",
      kind: "predict",
      title: "In which order?",
      card: "bfs-or-dfs",
      hints: ["`popleft` takes the oldest, and `pop` the newest."],
      versions: [
        {
          code: `from collections import deque

tree = {"a": "bc", "b": "de", "c": "f", "d": "", "e": "", "f": ""}
queue, order = deque("a"), ""
while queue:
    node = queue.popleft()
    order += node
    queue.extend(tree[node])
print(order)`,
          choices: ["abcdef", "abdecf", "acfbed", "debfca"],
          why: "The oldest leaves first, so each level is finished before the next one starts.",
        },
        {
          code: `tree = {"a": "bc", "b": "de", "c": "f", "d": "", "e": "", "f": ""}
stack, order = ["a"], ""
while stack:
    node = stack.pop()
    order += node
    stack.extend(tree[node])
print(order)`,
          choices: ["acfbed", "abdecf", "abcdef", "fcedba"],
          why: "The newest leaves first, so the search goes deep. It starts with the last child, because that was added last.",
        },
      ],
    },
    {
      id: "search-bugs",
      kind: "debug",
      title: "The search that goes wrong",
      card: "visited-set",
      versions: [
        {
          hints: ["Which end of the queue holds the places that were found first?"],
          prompt:
            "The shortest way from `a` to `e` has 2 steps, through `x`. `steps(graph, 'a', 'e')` gives 3. Which line is wrong?",
          code: `from collections import deque

graph = {"a": ["x", "b"], "b": ["c"], "c": ["e"], "x": ["e"], "e": []}

def steps(graph, start, end):
    queue, seen = deque([(start, 0)]), {start}
    while queue:
        place, count = queue.pop()
        if place == end:
            return count
        for near in graph[place]:
            if near not in seen:
                seen.add(near)
                queue.append((near, count + 1))`,
          line: 8,
          fix: "        place, count = queue.popleft()",
          otherFixes: { 14: "                queue.appendleft((near, count + 1))" },
          checks: [
            { call: "steps(graph, 'a', 'e')", want: "2" },
            { call: "steps(graph, 'a', 'c')", want: "2" },
            { call: "steps(graph, 'e', 'a')", want: "None" },
          ],
          why: "`pop` takes the newest, which makes this depth first. It finds a way, but not always the shortest.",
        },
        {
          hints: ["What does this code use for an empty tree?"],
          prompt:
            "`total(tree)` adds up a tree of nested tuples `(value, left, right)`. It should return 15, but raises `TypeError`. Which line is wrong?",
          code: `tree = (5, (2, None, None), (8, None, None))

def total(node):
    if node == ():
        return 0
    value, left, right = node
    return value + total(left) + total(right)`,
          line: 4,
          fix: "    if node is None:",
          checks: [
            { call: "total(tree)", want: "15" },
            { call: "total(None)", want: "0" },
          ],
          why: "The recursion must stop at the empty tree, which is `None` here. Without the right stop, it tries to unpack `None`.",
        },
      ],
    },
    {
      id: "write-graph",
      kind: "code",
      title: "Search a grid or a graph",
      card: "topological-order",
      versions: [
        {
          hints: [
            "`land` holds only what hasn’t been visited yet.",
            "Take the neighbor out of `land`, and keep it for later.",
          ],
          prompt:
            "`islands(grid)` should count the groups of land, `#`, that touch up, down, left or right. For each neighbor, what do you test, and what do you do with it?",
          code: `def islands(grid):
    land = set()
    for r, row in enumerate(grid):
        for c, cell in enumerate(row):
            if cell == "#":
                land.add((r, c))

    count = 0
    while land:
        count += 1
        stack = [land.pop()]
        while stack:
            r, c = stack.pop()
            for near in [(r - 1, c), (r + 1, c), (r, c - 1), (r, c + 1)]:
                if «near in land»:
                    «land.remove(near)»
                    «stack.append(near)»
    return count`,
          example: `print(islands(["##.", "..#", "#.#"]))`,
          checks: [
            { call: "islands(['##.', '..#', '#.#'])", want: "3" },
            { call: "islands(['###', '#.#', '###'])", want: "1" },
            { call: "islands(['..'])", want: "0" },
            { call: "islands([])", want: "0" },
          ],
          why: "Land leaves the set as soon as it is seen, so the set is also the memory. It needs no checks for the edges either.",
        },
        {
          hints: [
            "A course is active while you look at what it needs, and done afterward.",
            "What does it mean if you meet a course that is still active?",
          ],
          prompt:
            "`needs` maps each course to the courses it needs first. `can_finish(needs)` should return `False` if some courses need each other in a circle.",
          code: `def can_finish(needs):
    done, active = set(), set()

    def visit(course):
        if course in done:
            return True
        if course in active:
            return «False»
        «active.add(course)»
        for first in needs.get(course, []):
            if not «visit(first)»:
                return False
        active.remove(course)
        done.add(course)
        return True

    return all(visit(course) for course in needs)`,
          example: `print(can_finish({"b": ["a"], "c": ["b"]}))`,
          checks: [
            { call: "can_finish({'b': ['a'], 'c': ['b']})", want: "True" },
            { call: "can_finish({'a': ['b'], 'b': ['a']})", want: "False" },
            { call: "can_finish({'a': ['b'], 'b': ['c'], 'c': ['a']})", want: "False" },
            { call: "can_finish({'d': ['b', 'c'], 'b': ['a'], 'c': ['a']})", want: "True" },
            { call: "can_finish({'a': ['a']})", want: "False" },
          ],
          why: "Meeting a course that is still active means a circle. One that is done is fine, even if several courses need it.",
        },
      ],
    },
  ],
};
