import Redis from "ioredis";
import { config } from ".";
import logger from "./logger";
class RedisClient {
  private static instance: Redis;
  private static isConnected: boolean = false;
  constructor() {}

  public static getInstance(): Redis {
    if (!RedisClient.instance) {
      ((RedisClient.instance = new Redis(config.REDIS_URL)),
        {
          retryStrategy(times: number) {
            const delay = Math.min(times * 50, 2000);
            return delay;
          },
          maxRetriesPerRequest: 5,
        });
      RedisClient.setUpEventHandlers();
    }
    return RedisClient.instance;
  }
  private static setUpEventHandlers() {
    RedisClient.instance.on("connect", () => {
      logger.info("Connected to redis");
      RedisClient.isConnected = true;
    });
    RedisClient.instance.on("error", (err) => {
      logger.error("Error occurred with redis", err);
      RedisClient.isConnected = false;
    });
    RedisClient.instance.on("reconnecting", () => {
      logger.warn("Reconnecting to redis...");
    });
  }

  public static isReady(): boolean {
    return RedisClient.isConnected;
  }
}
export default RedisClient.getInstance();
