import clientPromise from "../../lib/mongodb";

/* =========================================================
   LINKITIN — LIVE PROFILE COUNTER
   ========================================================= */

const COUNTERS = "counters";

const COUNTER_ID = "profile_count";

export default async function handler(req, res) {
  /* -----------------------
     DISABLE CACHING
  ----------------------- */

  res.setHeader(
    "Cache-Control",
    "no-store, no-cache, must-revalidate, max-age=0"
  );

  res.setHeader("Pragma", "no-cache");

  res.setHeader("Expires", "0");

  /* -----------------------
     METHOD VALIDATION
  ----------------------- */

  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");

    return res.status(405).json({
      success: false,

      error: "Method not allowed.",
    });
  }

  try {
    /* -----------------------
       DATABASE CONNECTION
    ----------------------- */

    if (!process.env.DB_NAME) {
      throw new Error(
        "DB_NAME is missing"
      );
    }

    const client = await clientPromise;

    const db = client.db(
      process.env.DB_NAME
    );

    /* -----------------------
       GET COUNTER
    ----------------------- */

    const counter = await db
      .collection(COUNTERS)
      .findOne(
        {
          _id: COUNTER_ID,
        },
        {
          projection: {
            count: 1,
            updatedAt: 1,
          },

          maxTimeMS: 5000,

          readPreference: "primary",
        }
      );

    /* -----------------------
       MISSING COUNTER
    ----------------------- */

    if (!counter) {
      return res.status(404).json({
        success: false,

        error:
          "Profile counter not found.",
      });
    }

    /* -----------------------
       VALIDATE COUNT
    ----------------------- */

    const count = counter.count;

    if (
      typeof count !== "number" ||
      !Number.isSafeInteger(count) ||
      count < 0
    ) {
      return res.status(500).json({
        success: false,

        error:
          "Invalid profile counter value.",
      });
    }

    /* -----------------------
       RETURN LIVE COUNT
    ----------------------- */

    return res.status(200).json({
      success: true,

      count,

      updatedAt:
        counter.updatedAt || null,
    });
  } catch (error) {
    console.error(
      "[Linkitin Profile Count]",
      {
        name: error?.name,
        code: error?.code,
        message: error?.message,
      }
    );

    return res.status(503).json({
      success: false,

      error:
        "Profile count temporarily unavailable.",
    });
  }
}
