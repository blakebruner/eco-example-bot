import { defineConfig } from "commandkit/config"
import { menu } from "commandkit-plugin-menu"

export default defineConfig({
  plugins: [menu()]
})
