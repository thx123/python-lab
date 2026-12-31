// The topics, in the order in which the page teaches them.
import asyncTopic from "./async.js";
import chainmap from "./chainmap.js";
import classes from "./classes.js";
import comprehensions from "./comprehensions.js";
import counter from "./counter.js";
import decorators from "./decorators.js";
import defaultdict from "./defaultdict.js";
import deque from "./deque.js";
import dicts from "./dicts.js";
import dynamic from "./dynamic.js";
import errors from "./errors.js";
import files from "./files.js";
import functions from "./functions.js";
import graphs from "./graphs.js";
import heapq from "./heapq.js";
import iteration from "./iteration.js";
import itertools from "./itertools.js";
import lists from "./lists.js";
import mapFilterReduce from "./map-filter-reduce.js";
import match from "./match.js";
import records from "./records.js";
import searching from "./searching.js";
import sets from "./sets.js";
import specialMethods from "./special-methods.js";
import streams from "./streams.js";
import testing from "./testing.js";
import text from "./text.js";
import threads from "./threads.js";
import tuples from "./tuples.js";
import typing from "./typing.js";
import uv from "./uv.js";
import values from "./values.js";

export const groups = [
  { id: "basics", label: "Basics", tone: "blue" },
  { id: "containers", label: "Containers", tone: "green" },
  { id: "collections", label: "collections and heapq", tone: "orange" },
  { id: "data", label: "Working with data", tone: "blue" },
  { id: "programs", label: "Larger programs", tone: "green" },
  { id: "concurrency", label: "Many things at once", tone: "orange" },
  { id: "patterns", label: "Problem solving", tone: "blue" },
];

export const topics = [
  values,
  functions,
  lists,
  comprehensions,
  tuples,
  dicts,
  mapFilterReduce,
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
  match,
  uv,
  errors,
  classes,
  specialMethods,
  decorators,
  typing,
  files,
  testing,
  asyncTopic,
  streams,
  threads,
  searching,
  graphs,
  dynamic,
];
