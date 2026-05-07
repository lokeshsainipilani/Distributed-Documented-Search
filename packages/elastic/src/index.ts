import {Client} from "@elastic/elasticsearch";

export const elastic = new Client({
    node: process.env.ELASTIC_URL || "http://localhost:9200"
});

export const INDEX_NAME = "documents";

export * from "./setup.js";
export * from "./document.js";
export * from "./search.js";

export {createIndex} from "./setup.js";
export {indexDocument, deleteDocument} from "./document.js";
