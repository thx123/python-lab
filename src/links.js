// Every view has an address, so it can be shared and the browser's Back button works:
//   #learn/lists                a topic
//   #learn/lists/what-is-slow   one part of a topic
//   #review                     due cards; #review/slice-stop starts with that card
//   #practice                   all exercises; #practice/read-slices/2 opens version 2 of one
//   #test and #playground
// Links and saved progress use the ids in content/, so never rename an id.
import { findCard, findExercise, findTopic, plainId, topics } from "./catalog.js";
import { recall, remember } from "./storage.js";

export const learnLink = (topicId, part) => `#learn/${topicId}${part ? `/${plainId(part)}` : ""}`;
export const reviewLink = cardId => `#review/${cardId}`;
export const practiceLink = (id, version = 0) =>
  `#practice/${id}${version ? `/${version + 1}` : ""}`;

// The view that an address shows, or the last topic if it shows none.
export function readLink(hash = location.hash) {
  const [view, id, part] = hash.slice(1).split("/");
  if (view === "learn" && findTopic(id)) {
    remember("topic", id);
    return { view, topic: findTopic(id), part };
  }
  if (view === "review") return { view, card: findCard(id) };
  if (view === "practice") {
    const exercise = findExercise(id);
    return { view, exercise, version: exercise?.versions[Number(part) - 1] ? Number(part) - 1 : 0 };
  }
  if (view === "test" || view === "playground") return { view };
  return { view: "learn", topic: findTopic(recall("topic")) ?? topics[0] };
}
