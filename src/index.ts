import app from "./app";
import { config } from "./config";

app.listen(parseInt(config.PORT), () => {
  console.log(`ecommerce-api listening on :${config.PORT}`);
});
