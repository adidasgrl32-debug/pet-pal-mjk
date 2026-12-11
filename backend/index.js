import express from "express";
import cors from "cors";

const app = express();
const PORT = 3001;

app.use(cors());
app.use(express.json());

const FALLBACK_IMAGES = {
  Dog: "https://dog.ceo",
  Cat: "https://thecatapi.com",
  Rabbit: "https://unsplash.com",
};

async function dogPic() {
  try {
    const res = await fetch("https://dog.ceo");
    if (!res.ok) throw new Error("Dog API error");
    const data = await res.json();
    return data.message;
  } catch {
    return FALLBACK_IMAGES.Dog;
  }
}

async function catPic() {
  try {
    const res = await fetch("https://api.thecatapi.com/v1/images/search");
    if (!res.ok) throw new Error("Cat API error");
    const data = await res.json();
    return data[0]?.url || FALLBACK_IMAGES.Cat;
  } catch {
    return FALLBACK_IMAGES.Cat;
  }
}

async function makePet(id) {
  const names = ["Luna", "Max", "Bella", "Milo", "Coco"];
  const types = ["Cat", "Dog", "Rabbit"];
  const traits = ["Playful", "Shy", "Curious", "Lazy"];

  const type = types[Math.floor(Math.random() * types.length)];
  let image = FALLBACK_IMAGES.Rabbit;

  if (type === "Dog") image = await dogPic();
  else if (type === "Cat") image = await catPic();

  return {
    id,
    name: names[Math.floor(Math.random() * names.length)],
    type,
    trait: traits[Math.floor(Math.random() * traits.length)],
    image,
    adopted: false,
  };
}

// Store pets in memory so adopt/return routes actually update state
let petsCache = [];

app.get("/api/pets", async (req, res) => {
  if (petsCache.length === 0 || req.query.refresh === "true") {
    petsCache = await Promise.all([makePet(1), makePet(2), makePet(3)]);
  }
  res.json(petsCache);
});

app.post("/api/adopt/:id", (req, res) => {
  const pet = petsCache.find((p) => p.id === Number(req.params.id));
  if (!pet) return res.status(404).json({ error: "Pet not found" });

  pet.adopted = true;
  res.json({ message: "Adopted!", pet });
});

app.delete("/api/return/:id", (req, res) => {
  const pet = petsCache.find((p) => p.id === Number(req.params.id));
  if (!pet) return res.status(404).json({ error: "Pet not found" });

  pet.adopted = false;
  res.json({ message: "Returned", pet });
});

app.listen(PORT, () => {
  console.log(`Working PetPal API at http://localhost:${PORT}`);
});
