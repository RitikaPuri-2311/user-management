import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import SearchBar from "../app/components/SearchBar";
import type { UserFilters } from "../app/types/user";

// ─── Helper: default empty filters ───────────────────
const defaultFilters: UserFilters = { query: "" };

// ─── describe groups related tests ───────────────────
describe("SearchBar", () => {

  // ── Test 1: renders without crashing ──
  it("renders the search input", () => {
    // render() mounts the component into a fake DOM
    // The mock function vi.fn() records calls so we can check them
    render(<SearchBar filters={defaultFilters} onChange={jest.fn()} />);

    // screen.getByPlaceholderText finds an input by its placeholder
    const input = screen.getByPlaceholderText(/search/i);
    expect(input).toBeInTheDocument(); // jest-dom matcher
  });

  // ── Test 2: typing calls onChange ──
  it("calls onChange when user types", async () => {
    // userEvent.setup() creates a "user" that types realistically
    const user = userEvent.setup();
    const onChange = jest.fn(); // typed mock function

    render(<SearchBar filters={defaultFilters} onChange={onChange} />);

    const input = screen.getByRole("textbox", { name: /search users/i });
    await user.type(input, "Alice"); // simulates real typing

    // onChange should have been called once per character
    // The last call should have query: "Alice"
    expect(onChange).toHaveBeenLastCalledWith(
      expect.objectContaining({ query: "Alice" }) // partial match
    );
  });

  // ── Test 3: role filter ──
  it("calls onChange when role filter changes", async () => {
    const user = userEvent.setup();
    const onChange = jest.fn();

    render(<SearchBar filters={defaultFilters} onChange={onChange} />);

    // Find the role select by its aria-label
    const roleSelect = screen.getByRole("combobox", { name: /filter by role/i });
    await user.selectOptions(roleSelect, "admin");

    expect(onChange).toHaveBeenCalledWith(
      expect.objectContaining({ role: "admin" })
    );
  });

  // ── Test 4: clear role filter ──
  it("sets role to undefined when All Roles selected", async () => {
    const user = userEvent.setup();
    const onChange = jest.fn();

    // Start with a role already selected
    render(
      <SearchBar
        filters={{ query: "", role: "admin" }}
        onChange={onChange}
      />
    );

    const roleSelect = screen.getByRole("combobox", { name: /filter by role/i });
    await user.selectOptions(roleSelect, ""); // pick "All roles"

    expect(onChange).toHaveBeenCalledWith(
      expect.objectContaining({ role: undefined })
    );
  });
});