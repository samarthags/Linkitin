import { MongoClient } from "mongodb";
function connect() {
  if (!process.env.MONGODB_URI) throw new Error("Set MONGODB_URI");
  if (!global._mongoClientPromise) {
    global._mongoClientPromise = new MongoClient(process.env.MONGODB_URI)
      .connect()
      .catch((error) => {
        delete global._mongoClientPromise;
        throw error;
      });
  }
  return global._mongoClientPromise;
}
export default {
  then(resolve, reject) {
    return Promise.resolve().then(connect).then(resolve, reject);
  },
};
