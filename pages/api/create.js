import clientPromise from "../../lib/mongodb";
import { v2 as cloudinary } from "cloudinary";
import { randomBytes } from "crypto";

/* =========================================================
   LINKITIN — PROFILE CREATION API
   ========================================================= */

const USERS = "users";

const COUNTERS = "counters";

const COUNTER_ID = "profile_count";

import { valid, credentials, limited } from "../../lib/login";
import { hashToken, cookieName, saveOwnerCookie } from "../../lib/ownership";
import { categories, PLAT, moods } from "../../lib/design";

/* =========================================================
   CLOUDINARY
   ========================================================= */

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
  secure: true,
});

/* =========================================================
   NEXT.JS CONFIGURATION
   ========================================================= */

export const config = {
  api: {
    bodyParser: {
      sizeLimit: "8mb",
    },
  },
};

/* =========================================================
   API ERRORS
   ========================================================= */

class ApiError extends Error {
  constructor(status, message) {
    super(message);

    this.name = "ApiError";
    this.status = status;
  }
}

/* =========================================================
   TEXT HELPERS
   ========================================================= */

function text(value, maxLength = 300) {
  if (typeof value !== "string") {
    return "";
  }

  return value.trim().slice(0, maxLength);
}

function normalizeUsername(value) {
  return text(value, 100).toLowerCase();
}

function isObject(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

/* =========================================================
   USERNAME VALIDATION
   ========================================================= */

function validateUsername(username) {
  if (!username) {
    throw new ApiError(400, "Username is required.");
  }

  if (username.length < 3) {
    throw new ApiError(400, "Username must contain at least 3 characters.");
  }

  if (username.length > 24) {
    throw new ApiError(400, "Username cannot exceed 24 characters.");
  }

  if (!/^[a-z0-9_-]+$/.test(username)) {
    throw new ApiError(
      400,
      "Only letters, numbers, underscores and hyphens are allowed.",
    );
  }

  const reserved = [
    "api",
    "create",
    "admin",
    "_next",
    "dashboard",
    "settings",
    "login",
    "signup",
    "privacy",
    "terms",
  ];

  if (reserved.includes(username)) {
    throw new ApiError(400, "This username is reserved.");
  }
}

/* =========================================================
   URL VALIDATION
   ========================================================= */

function validateUrl(value) {
  const raw = text(value, 2048);

  if (!raw) {
    return "";
  }

  try {
    const parsed = new URL(raw);

    if (
      !["https:", "http:"].includes(parsed.protocol) ||
      parsed.username ||
      parsed.password
    ) {
      throw new Error();
    }

    return parsed.href;
  } catch {
    throw new ApiError(400, "One of your links contains an invalid address.");
  }
}

/* =========================================================
   CLOUDINARY IMAGE UPLOAD
   ========================================================= */

async function maybeUpload(value, allowIcon = false) {
  if (!value) {
    return "";
  }

  if (typeof value !== "string") {
    throw new ApiError(400, "Invalid image format.");
  }

  if (!value.startsWith("data:image/")) {
    if (
      allowIcon &&
      /^(fas|fab|far|fa-solid|fa-brands|fa-regular) fa-[a-z0-9-]+$/i.test(value)
    ) {
      return value;
    }

    if (value.startsWith("https://")) {
      return validateUrl(value);
    }

    throw new ApiError(400, "Invalid image or icon.");
  }

  if (!/^data:image\/(jpeg|jpg|png|webp|gif);base64,/i.test(value)) {
    throw new ApiError(400, "Please upload a JPG, PNG, GIF or WebP image.");
  }

  try {
    const result = await cloudinary.uploader.upload(value, {
      folder: "linkitin",
      resource_type: "image",
    });

    return result.secure_url;
  } catch (error) {
    console.error("[Linkitin Cloudinary]", error.message);

    throw new ApiError(502, "Image upload failed. Please try again.");
  }
}

/* =========================================================
   SOCIAL PROFILES
   ========================================================= */

function prepareSocials(value) {
  if (!isObject(value)) {
    return {};
  }

  const allowed = Object.keys(PLAT);
  const result = {};

  for (const key of allowed) {
    const content = text(value[key], 250);

    if (key === "mastodon" && content) validateUrl(content);
    if (content) {
      result[key] = content;
    }
  }

  return result;
}

/* =========================================================
   INTERESTS AND BADGES
   ========================================================= */

function prepareInterests(value) {
  const data = isObject(value) ? value : {};

  const result = {
    role: text(data.role, 80),
  };

  for (const category of categories) {
    const items = Array.isArray(data[category]) ? data[category] : [];

    result[category] = [
      ...new Set(items.map((item) => text(item, 60)).filter(Boolean)),
    ];
  }

  return result;
}

/* =========================================================
   CUSTOM PROFILE LINKS
   ========================================================= */

async function prepareLinks(value) {
  if (!Array.isArray(value)) {
    return [];
  }

  const normalized = value.map((item, index) => {
    if (!isObject(item)) {
      throw new ApiError(400, "Invalid profile link.");
    }

    const title = text(item.title, 60);

    const url = validateUrl(item.url);

    if (!title || !url) {
      throw new ApiError(400, "Every link needs a title and URL.");
    }

    const start = text(item.start, 5),
      end = text(item.end, 5);
    if (
      (start || end) &&
      (start === end ||
        ![start, end].every((t) => /^([01]\d|2[0-3]):[0-5]\d$/.test(t)))
    )
      throw new ApiError(400, "Choose a valid time range.");
    return {
      start,
      end,
      device: ["mobile", "desktop"].includes(item.device) ? item.device : "all",
      id:
        typeof item.id === "number" || typeof item.id === "string"
          ? item.id
          : Date.now() + index,

      title,

      url,

      icon: item.icon || "fas fa-link",
    };
  });

  const result = [];

  // Upload in small batches.
  for (let i = 0; i < normalized.length; i += 4) {
    const batch = normalized.slice(i, i + 4);

    const uploaded = await Promise.all(
      batch.map(async (item) => ({
        ...item,

        icon: await maybeUpload(item.icon, true),
      })),
    );

    result.push(...uploaded);
  }

  return result;
}

/* =========================================================
   BROWSER EDITING ACCESS
   ========================================================= */

/* =========================================================
   DATABASE TRANSACTION

   NEW PROFILE:
   1. Insert profile
   2. Save editing access
   3. Increase counter by 1

   EXISTING PROFILE:
   1. Verify ownership
   2. Update profile
   3. Leave counter unchanged
   ========================================================= */

async function saveProfile(
  client,
  db,
  profile,
  editing,
  tokenHash,
  login,
  sponsor,
  upload,
) {
  const users = db.collection(USERS);

  const owners = db.collection("profileOwners");

  const session = client.startSession();

  try {
    await session.withTransaction(async () => {
      const options = { session };
      async function attach(profileId){
        if(!upload)return;
        const images=db.collection("personaImages");
        const id=String(profileId);
        const prev=await images.findOne({_id:id},{session,projection:{revision:1,count:1,until:1}});
        if(prev?.revision||prev?.count||prev?.until>new Date())throw new ApiError(409,"A portrait already exists. Use your dashboard redraw.");
        const staged=await images.findOneAndDelete({...upload,expiresAt:{$gt:new Date()}},{session,includeResultMetadata:false});
        if(!staged?.revision)throw new ApiError(409,"Portrait expired. Retry before saving.");
        await images.replaceOne({_id:id},{_id:id,source:hashToken("scene-v1:"+profile.avatar),count:1,
          revision:staged.revision,data:staged.data,mimeType:staged.mimeType},{session,upsert:true});
      }

      const now = new Date();

      /* -----------------------
         EDIT EXISTING PROFILE
      ----------------------- */

      if (editing) {
        const user = await users.findOne(
          {
            username: profile.username,
          },
          {
            session,

            projection: {
              _id: 1,
            },
          },
        );

        if (!user) {
          throw new ApiError(404, "Profile not found.");
        }

        const owner = await owners.findOne(
          {
            _id: user._id,
            tokenHash,
          },
          options,
        );

        if (!owner) {
          throw new ApiError(
            403,
            "Editing access unavailable on this browser.",
          );
        }

        if (sponsor !== undefined)
          await owners.updateOne(
            { _id: user._id },
            sponsor ? { $set: { sponsor } } : { $unset: { sponsor: "" } },
            options,
          );
        await attach(user._id);
        await users.updateOne(
          {
            _id: user._id,
          },
          {
            $set: {
              ...profile,

              updatedAt: now,
            },
          },
          options,
        );

        return;
      }

      /* -----------------------
         CREATE NEW PROFILE
      ----------------------- */

      const result = await users.insertOne(
        {
          ...profile,

          createdAt: now,

          updatedAt: now,
        },
        options,
      );

      /* -----------------------
         SAVE OWNER ACCESS
      ----------------------- */

      await attach(result.insertedId);
      await owners.insertOne(
        {
          _id: result.insertedId,
          ...login,
          ...(sponsor ? { sponsor } : {}),

          tokenHash,
        },
        options,
      );

      /* -----------------------
         AUTOMATIC PROFILE COUNT
      ----------------------- */

      const update = await db.collection(COUNTERS).updateOne(
        {
          _id: COUNTER_ID,

          count: {
            $gte: 0,
          },
        },
        {
          $inc: {
            count: 1,
          },

          $set: {
            updatedAt: now,
          },
        },
        options,
      );

      if (update.matchedCount !== 1) {
        throw new ApiError(503, "Profile counter missing or invalid.");
      }
    });
  } finally {
    await session.endSession();
  }
}

/* =========================================================
   MAIN API HANDLER
   ========================================================= */

export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store, max-age=0");

  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");

    return res.status(405).json({
      success: false,

      error: "Method not allowed.",
    });
  }

  try {
    if (!isObject(req.body)) {
      throw new ApiError(400, "Invalid request body.");
    }

    const {
      username,
      name,
      dob,
      location,
      bio,
      aboutme,
      avatar,
      socialProfiles,
      links,
      interests,
      favSong,
      favArtist,
      favSongUrl,
      favSongTrackId,
      favSongImage,
      _isEditing,
    } = req.body;

    /* -----------------------
       VALIDATE PROFILE
    ----------------------- */

    const uname = normalizeUsername(username);

    const fullName = text(name, 70);

    const editing = _isEditing === true;

    validateUsername(uname);
    const skip =
      req.body.skipPassword === true && !req.body.password && !req.body.confirm;
    const id = req.body.upiId;
    let sponsor;
    if (id !== undefined) {
      if (typeof id !== "string") throw new ApiError(400, "Invalid UPI ID.");
      sponsor = null;
      if (id.trim()) {
        if (!/^[a-z0-9._-]{2,128}@[a-z0-9]{2,64}$/i.test(id.trim()))
          throw new ApiError(400, "Check your UPI ID.");
        sponsor = { id: id.trim() };
      }
    }
    if (
      !editing &&
      !skip &&
      (!valid(req.body.password) || req.body.confirm !== req.body.password)
    )
      throw new ApiError(400, "Enter a password and repeat it to confirm.");
    if (dob) {
      const date = new Date(String(dob) + "T00:00:00Z");
      if (
        !Number.isFinite(date.getTime()) ||
        date.toISOString().slice(0, 10) !== dob ||
        date > Date.now() + 86400000
      )
        throw new ApiError(400, "Check the birthday.");
    }

    if (!fullName) {
      throw new ApiError(400, "Please enter your full name.");
    }

    /* -----------------------
       DATABASE CONNECTION
    ----------------------- */

    const client = await clientPromise;

    if (!process.env.DB_NAME) {
      throw new ApiError(500, "Database configuration is missing.");
    }

    const db = client.db(process.env.DB_NAME);

    const users = db.collection(USERS);

    /* -----------------------
       CHECK EXISTING PROFILE
    ----------------------- */

    const existing = await users.findOne(
      {
        username: uname,
      },
      {
        projection: {
          _id: 1,
        },
      },
    );

    if (existing && !editing) {
      throw new ApiError(409, "Username already taken. Please choose another.");
    }

    if (!existing && editing) {
      throw new ApiError(404, "Profile not found.");
    }

    /* -----------------------
       OWNER TOKEN
    ----------------------- */

    let token;

    if (editing) {
      token = req.cookies?.[cookieName(uname)];

      if (!token || !/^[a-f0-9]{64}$/.test(token)) {
        throw new ApiError(
          403,
          "Editing access is unavailable on this browser.",
        );
      }

      const owner = await db.collection("profileOwners").findOne({
        _id: existing._id,

        tokenHash: hashToken(token),
      });

      if (!owner) {
        throw new ApiError(
          403,
          "You do not have permission to edit this profile.",
        );
      }
    } else {
      token = randomBytes(32).toString("hex");
    }

    /* -----------------------
       PROFILE DATA
    ----------------------- */

    const safeSocials = prepareSocials(socialProfiles);

    const safeInterests = prepareInterests(interests);

    const safeSongUrl = favSongUrl ? validateUrl(favSongUrl) : "";

    const safeSongImage = favSongImage ? validateUrl(favSongImage) : "";

    /* -----------------------
       UPLOAD MEDIA
    ----------------------- */

    let upload=null;
    if(interests?.personaEnabled!==false&&typeof avatar==="string"&&avatar.startsWith("data:image/")&&(!editing||req.body.personaToken)){
      if(typeof req.body.personaToken!=="string")throw new ApiError(400,"Finish the portrait or turn off Persona.");
      upload={_id:"upload:"+hashToken(req.body.personaToken),source:hashToken("scene-v1:"+avatar)};
      if(!await db.collection("personaImages").findOne({...upload,expiresAt:{$gt:new Date()}},{projection:{_id:1}}))
        throw new ApiError(409,"Portrait expired. Retry before saving.");
    }
    const [safeAvatar, safeLinks] = await Promise.all([
      maybeUpload(avatar),

      prepareLinks(links),
    ]);

    /* -----------------------
       FINAL PROFILE DOCUMENT
    ----------------------- */

    const profile = {
      ...(sponsor !== undefined
        ? { sponsorEnabled: Boolean(sponsor), sponsorAmount: 0 }
        : {}),
      username: uname,

      name: fullName,
      mood: Object.hasOwn(moods, req.body.mood)
        ? String(req.body.mood)
        : "Dawn",
      greeting: true,

      dob: text(dob, 10) || null,

      location: text(location, 90),

      bio: "",

      aboutme: text(aboutme, 500),

      avatar: safeAvatar,

      socialProfiles: safeSocials,

      links: safeLinks,

      interests: { role: safeInterests.role, personaEnabled: interests?.personaEnabled !== false },

      favSong: text(favSong, 200),

      favArtist: text(favArtist, 200),
      favouriteArtist: text(req.body.favouriteArtist, 100),
      artistId: /^[a-zA-Z0-9]{22}$/.test(req.body.artistId || "")
        ? String(req.body.artistId)
        : "",
      artistImage: /^https:\/\/i\.scdn\.co\/image\/[a-z0-9]+$/i.test(
        req.body.artistImage || "",
      )
        ? String(req.body.artistImage)
        : "",

      favSongUrl: safeSongUrl,

      favSongTrackId: text(favSongTrackId, 100),

      favSongImage: safeSongImage,
    };

    /* -----------------------
       SAVE TO MONGODB
    ----------------------- */

    if (!editing && (await limited(db, req, "create", 15)))
      throw new ApiError(429, "Too many profiles. Try again later.");

    await saveProfile(
      client,
      db,
      profile,
      editing,
      hashToken(token),

      editing || skip ? null : await credentials(req.body.password),
      sponsor,
      upload,
    );
    res.setHeader("Cache-Control", "private, no-store");

    /* -----------------------
       SAVE BROWSER ACCESS
    ----------------------- */

    saveOwnerCookie(res, uname, token);

    /* -----------------------
       PUBLIC URL
    ----------------------- */

    const base = (
      process.env.NEXT_PUBLIC_BASE_URL || "https://linkitin.site"
    ).replace(/\/+$/, "");

    /* -----------------------
       SUCCESS RESPONSE
    ----------------------- */

    return res.status(editing ? 200 : 201).json({
      success: true,

      profile,

      created: !editing,

      updated: editing,

      counterIncremented: !editing,

      username: uname,

      url: `${base}/${uname}`,

      message: editing
        ? "Your profile has been updated."
        : "Your Linkitin profile is live!",
    });
  } catch (error) {
    /* -----------------------
       DUPLICATE USERNAME
    ----------------------- */

    if (error?.code === 11000) {
      return res.status(409).json({
        success: false,

        error: "This username is already taken.",
      });
    }

    /* -----------------------
       EXPECTED ERRORS
    ----------------------- */

    if (error instanceof ApiError) {
      return res.status(error.status).json({
        success: false,

        error: error.message,
      });
    }

    /* -----------------------
       DATABASE ERRORS
    ----------------------- */

    console.error("[Linkitin Create API]", {
      name: error?.name,
      code: error?.code,
      message: error?.message,
    });

    return res.status(500).json({
      success: false,

      error: "Unable to save your profile. Please try again.",
    });
  }
}

