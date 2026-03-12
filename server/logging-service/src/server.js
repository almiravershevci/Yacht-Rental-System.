import dotenv from "dotenv";
import app from "./app.js";

dotenv.config();
const PORT = process.env.PORT || 3004;

app.listen(PORT, () => {
  console.log(`Logging Service running on ${PORT}`);
});
