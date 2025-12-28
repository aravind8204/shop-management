import {
  format,
  startOfWeek,
  startOfMonth,
  isSameDay,
  isSameWeek,
  isSameMonth,
} from "date-fns";

export const groupBills = (bills, view, selectedDate) => {
  const dataMap = {};

  bills.forEach(bill => {
    const billDate = new Date(bill.createdAt);
    let key;

    // ✅ DAY → only selected date
    if (view === "day") {
      if (!isSameDay(billDate, selectedDate)) return;
      key = format(selectedDate, "yyyy-MM-dd");
    }

    // ✅ WEEK → only selected week
    if (view === "week") {
      if (!isSameWeek(billDate, selectedDate)) return;
      key = format(startOfWeek(billDate), "yyyy-MM-dd");
    }

    // ✅ MONTH → only selected month
    if (view === "month") {
      if (!isSameMonth(billDate, selectedDate)) return;
      key = format(startOfMonth(billDate), "yyyy-MM");
    }

    if (!dataMap[key]) {
      dataMap[key] = { date: key, revenue: 0, profit: 0 };
    }

    dataMap[key].revenue += bill.total;
    dataMap[key].profit += bill.profit;
  });

  return Object.values(dataMap);
};
