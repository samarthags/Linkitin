export default async function createProfileWithCount({
  client,
  db,
  profiles,
  profile,
}) {
  const session = client.startSession();

  try {
    const result = await session.withTransaction(
      async () => {
        const inserted = await profiles.insertOne(
          profile,
          { session }
        );

        const counter = await db
          .collection("counters")
          .updateOne(
            {
              _id: "profile_count",
            },
            {
              $inc: {
                count: 1,
              },
              $set: {
                updatedAt: new Date(),
              },
            },
            { session }
          );

        if (counter.matchedCount !== 1) {
          throw new Error(
            "Profile counter is missing."
          );
        }

        return {
          insertedId: inserted.insertedId,
          success: true,
        };
      },
      {
        readPreference: "primary",
        readConcern: {
          level: "snapshot",
        },
        writeConcern: {
          w: "majority",
        },
      }
    );

    return result;
  } finally {
    await session.endSession();
  }
}
