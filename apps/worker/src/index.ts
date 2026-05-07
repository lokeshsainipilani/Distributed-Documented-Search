import dotenv from "dotenv";
dotenv.config();

import { startConsumer } from "./consumers/indexConsumer.js";

startConsumer().catch(console.error);