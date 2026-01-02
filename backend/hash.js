const bcrypt = require("bcrypt");

async function generateHash() {
  const password = "meowmustang@Oberoi13554"; // 🔴 change this
  const hash = await bcrypt.hash(password, 10);
  console.log("Password hash:", hash);
}

generateHash();
