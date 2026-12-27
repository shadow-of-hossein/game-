import {z} from "zod";
const message=z.object({channel:z.string().min(1).max(180),data:z.unknown()});
export const schema=z.union([message,z.object({messages:z.array(message).min(1).max(50)})]);