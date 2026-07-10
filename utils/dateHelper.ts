export const DateHelper = {
  today(): Date {
    return new Date();
  },

  formatISO(date: Date): string {
    const yyyy = date.getFullYear();
    const mm = String(date.getMonth() + 1).padStart(2, '0');
    const dd = String(date.getDate()).padStart(2, '0');
    return `${yyyy}-${mm}-${dd}`;
  },

  addDays(date: Date, days: number): Date {
    const copy = new Date(date);
    copy.setDate(copy.getDate() + days);
    return copy;
  },

  todayISO(): string {
    return DateHelper.formatISO(new Date());
  },

  tomorrowISO(): string {
    return DateHelper.formatISO(DateHelper.addDays(new Date(), 1));
  },

  daysFromNowISO(days: number): string {
    return DateHelper.formatISO(DateHelper.addDays(new Date(), days));
  },

  pastDateISO(daysAgo: number): string {
    return DateHelper.formatISO(DateHelper.addDays(new Date(), -daysAgo));
  },
};
