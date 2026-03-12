import dotenv from "dotenv";
import app from "./app.js";

dotenv.config();
const PORT = process.env.PORT || 5005;

app.listen(PORT, () => {
  console.log(`Contact Service running on ${PORT}`);
});
