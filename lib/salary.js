import { ApiError } from "./api";

export function salaryValue(value) {
  const salary = Number(value || 0);
  if (!Number.isInteger(salary) || salary < 0 || salary > 999999999) throw new ApiError("badSalary");
  return salary;
}
