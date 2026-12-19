import { drawMusic } from "./chiptune";

const samples = drawMusic();
postMessage(samples, { transfer: [samples.buffer] });
