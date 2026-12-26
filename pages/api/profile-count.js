import { MongoClient } from "mongodb";

/* =========================================================
   LINKITIN PROFILE COUNTER API
   ========================================================= */

const COLLECTION = "counters";
const DOCUMENT_ID = "profile_count";

/* =========================================================
   MONGODB CONNECTION
   ========================================================= */

async function getDatabase() {
  const uri = process.env.MONGODB_URI;

  if (!uri) {
    throw new Error(
      "MONGODB_URI environment variable is missing"
    );
  }

  if (!globalThis.linkitinMongoPromise) {
    const client = new MongoClient(uri, {
      maxPoolSize: 5,
      minPoolSize: 0,

      serverSelectionTimeoutMS: 5000,
      connectTimeoutMS: 5000,
      socketTimeoutMS: 8000,

      maxIdleTimeMS: 60000,
    });

    globalThis.linkitinMongoPromise = client
      .connect()
      .catch(async (error) => {
        globalThis.linkitinMongoPromise = null;

        await client.close().catch(() => {});

        throw error;
      });
  }

  const client = await globalThis.linkitinMongoPromise;

  const databaseName =
    process.env.MONGODB_DB ||
    process.env.MONGODB_DB_NAME;

  return databaseName
    ? client.db(databaseName)
    : client.db();
}

/* =========================================================
   GET PROFILE COUNT
   ========================================================= */

export default async function handler(req, res) {
  res.setHeader(
    "Cache-Control",
    "no-store, max-age=0"
  );

  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");

    return res.status(405).json({
      success: false,
      error: "Method not allowed",
    });
  }

  try {
    const db = await getDatabase();

    const counter = await db
      .collection(COLLECTION)
      .findOne(
        {
          _id: DOCUMENT_ID,
        },
        {
          projection: {
            count: 1,
          },
          maxTimeMS: 4000,
        }
      );

    if (!counter) {
      return res.status(404).json({
        success: false,
        error: "Profile counter not configured",
      });
    }

    const count = counter.count;

    if (
      typeof count !== "number" ||
      !Number.isSafeInteger(count) ||
      count < 0
    ) {
      return res.status(500).json({
        success: false,
        error: "Invalid counter value",
      });
    }

    return res.status(200).json({
      success: true,
      count,
    });
  } catch (error) {
    console.error(
      "[Linkitin Counter]",
      error.name,
      error.code || ""
    );

    return res.status(503).json({
      success: false,
      error: "Profile count temporarily unavailable",
    });
  }
}
