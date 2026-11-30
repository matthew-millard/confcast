import { PlusIcon } from "@phosphor-icons/react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, waitFor } from "storybook/test";
import { Button } from "@components/Button/Button";

const meta = {
  component: Button,
  tags: ["autodocs"],
  args: {
    children: "Create account",
    icon: "None",
    disabled: false,
    pending: false,
    fullWidth: false,
    onClick: fn(),
  },
  argTypes: {
    type: { control: "inline-radio", options: ["button", "submit", "reset"] },
    icon: {
      control: "select",
      options: ["None", "Plus"],
      mapping: { None: undefined, Plus: <PlusIcon /> },
    },
  },
} satisfies Meta<typeof Button>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Primary: Story = {
  play: async ({ args, canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Create account" }));
    await expect(args.onClick).toHaveBeenCalledOnce();
  },
};

export const Secondary: Story = {
  args: { variant: "secondary", children: "Cancel" },
};

export const Disabled: Story = {
  args: { disabled: true },
  play: async ({ args, canvas, userEvent }) => {
    const button = canvas.getByRole("button", { name: "Create account" });
    await expect(button).toBeDisabled();
    await userEvent.click(button);
    await expect(args.onClick).not.toHaveBeenCalled();
  },
};

export const Pending: Story = {
  args: { pending: true },
  play: async ({ args, canvas, canvasElement, userEvent }) => {
    const button = canvas.getByRole("button", { name: "Create account" });
    await expect(button).toHaveAttribute("aria-busy", "true");
    button.focus();
    await expect(button).toHaveFocus();
    await userEvent.click(button);
    await expect(args.onClick).not.toHaveBeenCalled();
    await waitFor(() => expect(canvasElement.querySelector('[class*="spinner"]')).not.toBeNull());
  },
};

export const FullWidth: Story = {
  args: { fullWidth: true },
};

export const WithIcon: Story = {
  args: { icon: "Plus", children: "Add talk" },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("button")).toHaveAccessibleName("Add talk");
  },
};

export const OnBrandSurface: Story = {
  decorators: [
    (Story) => (
      <div data-surface="brand" style={{ padding: "var(--padding-2xl)" }}>
        <Story />
      </div>
    ),
  ],
};
