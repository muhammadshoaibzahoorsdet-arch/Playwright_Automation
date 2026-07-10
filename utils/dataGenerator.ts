function uniqueSuffix(): string {
  return `${Date.now()}${Math.floor(Math.random() * 1000)}`;
}

export const DataGenerator = {
  uniqueUsername(prefix = 'qa_user'): string {
    return `${prefix}_${uniqueSuffix()}`;
  },

  uniqueEmployeeFirstName(prefix = 'Auto'): string {
    return `${prefix}${uniqueSuffix()}`;
  },

  uniqueLastName(prefix = 'Tester'): string {
    return `${prefix}${uniqueSuffix()}`;
  },

  uniqueEmail(prefix = 'qa'): string {
    return `${prefix}.${uniqueSuffix()}@example.test`;
  },

  strongPassword(): string {
    return `Qa!Pass${uniqueSuffix()}`;
  },

  randomComment(): string {
    return `Automated test comment ${uniqueSuffix()}`;
  },
};
