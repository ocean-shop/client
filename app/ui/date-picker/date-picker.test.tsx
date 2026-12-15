import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { DatePicker } from "./date-picker";
import { formatDatePickerLabelHelper } from "./helpers/format-date-picker-label";
import { getDatePickerInitialCursorHelper } from "./helpers/get-date-picker-initial-cursor";
import { getDatePickerPageRangeHelper } from "./helpers/get-date-picker-page-range";
import { parseDatePickerCursorHelper } from "./helpers/parse-date-picker-cursor";
import { shiftDatePickerCursorHelper } from "./helpers/shift-date-picker-cursor";
import type { DatePickerProps } from "./types/date-picker.types";

const TODAY = new Date(2026, 11, 15, 12);

const renderPicker = (props: Partial<DatePickerProps> = {}) => {
  const onChange = vi.fn();

  render(<DatePicker value={null} onChange={onChange} aria-label="Дата" {...props} />);

  return {
    onChange,
    user: userEvent.setup(),
    trigger: screen.getByRole("button", { name: "Дата" }),
  };
};

beforeEach(() => {
  // Only the clock is faked, so user-event's own timers keep running.
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(TODAY);
});

afterEach(() => {
  vi.useRealTimers();
});

describe("DatePicker", () => {
  it("opens on today's month and picks a day", async () => {
    const { onChange, user, trigger } = renderPicker();

    expect(trigger).toHaveTextContent("ДД.ММ.РРРР");

    await user.click(trigger);

    expect(screen.getByRole("dialog")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Обрати рік" })).toHaveTextContent("Грудень 2026");
    expect(screen.getByRole("button", { name: "15" })).toHaveAttribute("aria-current", "date");

    await user.click(screen.getByRole("button", { name: "20" }));

    expect(onChange).toHaveBeenCalledWith("2026-12-20");
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(trigger).toHaveFocus();
  });

  it("shows the picked date and clears it", async () => {
    const { onChange, user, trigger } = renderPicker({ value: "1990-05-21", clearable: true });

    expect(trigger).toHaveTextContent("21.05.1990");

    await user.click(trigger);

    expect(screen.getByRole("button", { name: "Обрати рік" })).toHaveTextContent("Травень 1990");
    expect(screen.getByRole("button", { name: "21" })).toHaveAttribute("aria-pressed", "true");

    await user.click(screen.getByRole("button", { name: "Очистити" }));

    expect(onChange).toHaveBeenCalledWith(null);
  });

  it("pages through months and drills down from years to days", async () => {
    const { user, trigger } = renderPicker({ value: "2025-03-02" });

    await user.click(trigger);
    await user.click(screen.getByRole("button", { name: "Попередній місяць" }));
    expect(screen.getByRole("button", { name: "Обрати рік" })).toHaveTextContent("Лютий 2025");

    await user.click(screen.getByRole("button", { name: "Наступний місяць" }));
    await user.click(screen.getByRole("button", { name: "Обрати рік" }));
    expect(screen.getByText("2016 – 2027")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "2025" })).toHaveAttribute("aria-pressed", "true");

    await user.click(screen.getByRole("button", { name: "Наступні роки" }));
    expect(screen.getByText("2028 – 2039")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Попередні роки" }));
    await user.click(screen.getByRole("button", { name: "2026" }));

    expect(screen.getByRole("button", { name: "Обрати рік" })).toHaveTextContent("2026");
    expect(screen.getByRole("button", { name: "Грудень 2026" })).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Попередній рік" }));
    expect(screen.getByRole("button", { name: "Березень 2025" })).toHaveAttribute(
      "aria-pressed",
      "true"
    );
    await user.click(screen.getByRole("button", { name: "Наступний рік" }));
    await user.click(screen.getByRole("button", { name: "Квітень 2026" }));

    expect(screen.getByRole("button", { name: "Обрати рік" })).toHaveTextContent("Квітень 2026");
  });

  it("keeps out dates outside min and max", async () => {
    const { user, trigger } = renderPicker({ min: "2026-12-10", max: "2026-12-20" });

    await user.click(trigger);

    expect(screen.getByRole("button", { name: "5" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "25" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "15" })).toBeEnabled();
    expect(screen.getByRole("button", { name: "Попередній місяць" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Наступний місяць" })).toBeDisabled();

    await user.click(screen.getByRole("button", { name: "Обрати рік" }));
    expect(screen.getByRole("button", { name: "2025" })).toBeDisabled();
  });

  it("starts from min or max when today lies outside them", async () => {
    const { user, trigger } = renderPicker({ min: "2027-02-01" });

    await user.click(trigger);
    expect(screen.getByRole("button", { name: "Обрати рік" })).toHaveTextContent("Лютий 2027");
  });

  it("opens on the year grid when asked to and nothing is picked", async () => {
    const { user, trigger } = renderPicker({ initialView: "years", max: "2000-06-01" });

    await user.click(trigger);

    expect(screen.getByText("1992 – 2003")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "2001" })).toBeDisabled();
  });

  it("closes on Escape and on a click outside, and shows the invalid state", async () => {
    const { user, trigger } = renderPicker({ invalid: true });

    expect(trigger.className).toContain("border-error-dark");

    await user.click(trigger);
    expect(trigger.className).toContain("border-accent");
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();

    await user.click(trigger);
    fireEvent.pointerDown(document.body);
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });
});

describe("date picker helpers", () => {
  it("parses and formats only YYYY-MM-DD values", () => {
    expect(formatDatePickerLabelHelper(null)).toBeNull();
    expect(formatDatePickerLabelHelper("21.05.1990")).toBeNull();
    expect(parseDatePickerCursorHelper("bad")).toBeNull();
    expect(parseDatePickerCursorHelper("1990-05-21")).toEqual({ year: 1990, month: 4 });
  });

  it("shifts the cursor across year boundaries", () => {
    expect(shiftDatePickerCursorHelper("days", { year: 2026, month: 0 }, -1)).toEqual({
      year: 2025,
      month: 11,
    });
    expect(shiftDatePickerCursorHelper("days", { year: 2026, month: 11 }, 1)).toEqual({
      year: 2027,
      month: 0,
    });
    expect(shiftDatePickerCursorHelper("months", { year: 2026, month: 3 }, 1).year).toBe(2027);
    expect(shiftDatePickerCursorHelper("years", { year: 2026, month: 3 }, -1).year).toBe(2014);
  });

  it("gives each view's date range", () => {
    expect(getDatePickerPageRangeHelper("days", { year: 2024, month: 1 })).toEqual([
      "2024-02-01",
      "2024-02-29",
    ]);
    expect(getDatePickerPageRangeHelper("months", { year: 2024, month: 1 })).toEqual([
      "2024-01-01",
      "2024-12-31",
    ]);
    expect(getDatePickerPageRangeHelper("years", { year: 2024, month: 1 })).toEqual([
      "2016-01-01",
      "2027-12-31",
    ]);
  });

  it("falls back to today's month for a malformed min or max", () => {
    const today = { year: 2026, month: 11 };

    expect(getDatePickerInitialCursorHelper(null, "2026-12-15", "2030-bad")).toEqual(today);
    expect(getDatePickerInitialCursorHelper(null, "2026-12-15", undefined, "2020-bad")).toEqual(
      today
    );
    expect(getDatePickerInitialCursorHelper(null, "2026-12-15", undefined, "2020-01-01")).toEqual({
      year: 2020,
      month: 0,
    });
  });
});
