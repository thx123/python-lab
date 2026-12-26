// The topics, in the order in which the page teaches them.
import chainmap from "./chainmap.js";
import classes from "./classes.js";
import comprehensions from "./comprehensions.js";
import counter from "./counter.js";
import defaultdict from "./defaultdict.js";
import deque from "./deque.js";
import dicts from "./dicts.js";
import errors from "./errors.js";
import functions from "./functions.js";
import heapq from "./heapq.js";
import iteration from "./iteration.js";
import itertools from "./itertools.js";
import lists from "./lists.js";
import records from "./records.js";
import sets from "./sets.js";
import text from "./text.js";
import tuples from "./tuples.js";
import uv from "./uv.js";
import values from "./values.js";

export const groups = [
  { id: "basics", label: "Basics", tone: "blue" },
  { id: "containers", label: "Containers", tone: "green" },
  { id: "collections", label: "collections and heapq", tone: "orange" },
  { id: "data", label: "Working with data", tone: "blue" },
  { id: "programs", label: "Larger programs", tone: "green" },
];

export const topics = [
  values,
  functions,
  lists,
  comprehensions,
  tuples,
  dicts,
  sets,
  counter,
  defaultdict,
  chainmap,
  deque,
  heapq,
  records,
  iteration,
  itertools,
  text,
  uv,
  errors,
  classes,
];
