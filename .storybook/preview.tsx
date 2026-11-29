import type { Preview } from "@storybook/react-vite";
import { IconProvider } from "@components/IconProvider/IconProvider";
import "../app/styles/fonts.css";
import "../app/styles/tokens.css";
import "../app/app.css";

const preview: Preview = {
  decorators: [
    (Story) => (
      <IconProvider>
        <Story />
      </IconProvider>
    ),
  ],
  parameters: {
    a11y: { test: "todo" },
  },
};

export default preview;
