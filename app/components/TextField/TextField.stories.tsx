import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";
import { TextField } from "@components/TextField/TextField";

const meta = {
  component: TextField,
  tags: ["autodocs"],
  args: { label: "Email", type: "email", placeholder: "owner@example.com", disabled: false },
} satisfies Meta<typeof TextField>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Invalid: Story = {
  args: { defaultValue: "owner@example", error: "Invalid email address." },
  play: async ({ canvas }) => {
    const input = canvas.getByLabelText("Email");
    await expect(input).toHaveAttribute("aria-invalid", "true");
    await expect(input).toHaveAccessibleDescription("Invalid email address.");
  },
};

export const Disabled: Story = {
  args: { disabled: true, defaultValue: "owner@example.com" },
  play: async ({ canvas }) => {
    await expect(canvas.getByLabelText("Email")).toBeDisabled();
  },
};

export const OnBrandSurface: Story = {
  args: { hint: "We'll send a confirmation link." },
  decorators: [
    (Story) => (
      <div data-surface="brand" style={{ padding: "var(--padding-2xl)" }}>
        <Story />
      </div>
    ),
  ],
};

export const WithHint: Story = {
  args: {
    label: "Password",
    type: "password",
    placeholder: undefined,
    hint: "At least 8 characters.",
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByLabelText("Password")).toHaveAccessibleDescription(
      "At least 8 characters.",
    );
  },
};
