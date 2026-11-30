import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";
import { Stack } from "@components/Stack/Stack";

const block = {
  padding: "var(--padding-lg)",
  background: "var(--bg-secondary)",
  borderRadius: "var(--radius-md)",
};

const meta = {
  component: Stack,
  tags: ["autodocs"],
  args: {
    gap: "md",
    children: ["One", "Two", "Three"].map((text) => (
      <div key={text} style={block}>
        {text}
      </div>
    )),
  },
  argTypes: {
    gap: {
      control: "select",
      options: ["2xs", "xs", "sm", "md", "lg", "xl", "2xl", "3xl", "4xl"],
    },
  },
} satisfies Meta<typeof Stack>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvas }) => {
    const stack = canvas.getByText("One").parentElement as HTMLElement;
    await expect(getComputedStyle(stack).flexDirection).toBe("column");
    await expect(getComputedStyle(stack).rowGap).toBe("12px");
  },
};

export const AsList: Story = {
  args: {
    as: "ul",
    children: ["One", "Two", "Three"].map((text) => (
      <li key={text} style={block}>
        {text}
      </li>
    )),
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("list")).toBeInTheDocument();
    await expect(canvas.getAllByRole("listitem")).toHaveLength(3);
  },
};
