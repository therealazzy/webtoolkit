import "dotenv/config";
import { createClient} from "redis";
import { logger } from "./logger";

const redisURL = process.env.REDIS_URL;

if(!redisURL){
    throw new Error("REDIS_URL is not defined!!!")
}

let hasConnected = false;

export const redis = createClient({
    url: redisURL,
    disableOfflineQueue: true,
    socket: {
        reconnectStrategy: (retries: number) => {
            if(!hasConnected && retries > 5){
                return new Error("redis startup limit reached");
            } else{
                return Math.min(retries * 200, 2000);
            }
        }
    }
});

redis.on('error', err => logger.error({err}, "Redis client error"));
redis.on('ready', () => {hasConnected = true});