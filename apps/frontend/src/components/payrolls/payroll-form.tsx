"use client";

import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { CreatePayroll, createPayrollSchema, Payroll } from "@/lib/schemas/payroll.schema";
import { Employee } from "@/lib/schemas/employee.schema";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader2 } from "lucide-react";
import { formatCurrency } from "@/lib/utils";
import { useTypedTranslations } from "@/lib/i18n";

interface PayrollFormProps {
  payroll?: Payroll;
  employees: Employee[];
  onSubmit: (data: CreatePayroll) => void;
  onCancel: () => void;
  isLoading?: boolean;
  onCalculate?: (employeeId: string, month: number, year: number) => Promise<any>;
}

export function PayrollForm({
  payroll,
  employees,
  onSubmit,
  onCancel,
  isLoading,
  onCalculate,
}: PayrollFormProps) {
  const payrollsT = useTypedTranslations('payrolls');
  const commonT = useTypedTranslations('common');

  const paymentMethods = [
    { value: "bank_transfer", label: payrollsT('bankTransfer') },
    { value: "cash", label: payrollsT('cash') },
    { value: "card", label: payrollsT('card') },
  ];

  const payrollTypes = [
    { value: "salary", label: payrollsT('salary') },
    { value: "bonus", label: payrollsT('bonus') },
    { value: "advance", label: payrollsT('advance') },
    { value: "vacation", label: payrollsT('vacation') },
    { value: "sick_leave", label: payrollsT('sickLeave') },
    { value: "other", label: payrollsT('other') },
  ];

  const months = [
    { value: 1, label: payrollsT('january') },
    { value: 2, label: payrollsT('february') },
    { value: 3, label: payrollsT('march') },
    { value: 4, label: payrollsT('april') },
    { value: 5, label: payrollsT('may') },
    { value: 6, label: payrollsT('june') },
    { value: 7, label: payrollsT('july') },
    { value: 8, label: payrollsT('august') },
    { value: 9, label: payrollsT('september') },
    { value: 10, label: payrollsT('october') },
    { value: 11, label: payrollsT('november') },
    { value: 12, label: payrollsT('december') },
  ];
  const [isCalculating, setIsCalculating] = useState(false);
  const currentDate = new Date();
  const currentYear = currentDate.getFullYear();
  const currentMonth = currentDate.getMonth() + 1;

  const form = useForm<CreatePayroll>({
    resolver: zodResolver(createPayrollSchema),
    defaultValues: payroll || {
      employeeId: "",
      employeeName: "",
      period: { month: currentMonth, year: currentYear },
      baseSalary: 0,
      bonusAmount: 0,
      overtimeHours: 0,
      overtimeAmount: 0,
      vacationPay: 0,
      sickLeavePay: 0,
      otherPayments: 0,
      incomeTax: 0,
      socialTax: 0,
      pensionContribution: 0,
      advancePayment: 0,
      fines: 0,
      otherDeductions: 0,
      totalAccrued: 0,
      totalDeductions: 0,
      netPay: 0,
      paymentMethod: "bank_transfer",
      type: "salary",
      status: "draft",
    },
  });

  const watchedValues = form.watch([
    "baseSalary",
    "bonusAmount",
    "overtimeAmount",
    "vacationPay",
    "sickLeavePay",
    "otherPayments",
    "incomeTax",
    "socialTax",
    "pensionContribution",
    "advancePayment",
    "fines",
    "otherDeductions",
  ]);

  useEffect(() => {
    const [
      baseSalary,
      bonusAmount,
      overtimeAmount,
      vacationPay,
      sickLeavePay,
      otherPayments,
      incomeTax,
      socialTax,
      pensionContribution,
      advancePayment,
      fines,
      otherDeductions,
    ] = watchedValues;

    const totalAccrued =
      (baseSalary || 0) +
      (bonusAmount || 0) +
      (overtimeAmount || 0) +
      (vacationPay || 0) +
      (sickLeavePay || 0) +
      (otherPayments || 0);

    const totalDeductions =
      (incomeTax || 0) +
      (socialTax || 0) +
      (pensionContribution || 0) +
      (advancePayment || 0) +
      (fines || 0) +
      (otherDeductions || 0);

    const netPay = totalAccrued - totalDeductions;

    form.setValue("totalAccrued", totalAccrued);
    form.setValue("totalDeductions", totalDeductions);
    form.setValue("netPay", netPay);
  }, [watchedValues, form]);

  const handleCalculate = async () => {
    const employeeId = form.getValues("employeeId");
    const period = form.getValues("period");

    if (!employeeId || !onCalculate) return;

    setIsCalculating(true);
    try {
      const calculated = await onCalculate(employeeId, period.month, period.year);

      // Заполняем форму рассчитанными значениями
      form.setValue("baseSalary", calculated.baseSalary);
      form.setValue("bonusAmount", calculated.bonusAmount);
      form.setValue("incomeTax", calculated.incomeTax);
      form.setValue("socialTax", calculated.socialTax);
      form.setValue("pensionContribution", calculated.pensionContribution);

      const selectedEmployee = employees.find((emp) => emp.id === employeeId);
      if (selectedEmployee) {
        form.setValue(
          "employeeName",
          `${selectedEmployee.lastName} ${selectedEmployee.firstName} ${
            selectedEmployee.middleName || ""
          }`.trim()
        );
      }
    } catch (error) {
      console.error("Calculation error:", error);
    } finally {
      setIsCalculating(false);
    }
  };

  const handleEmployeeChange = (employeeId: string) => {
    const selectedEmployee = employees.find((emp) => emp.id === employeeId);
    if (selectedEmployee) {
      form.setValue("employeeId", employeeId);
      form.setValue(
        "employeeName",
        `${selectedEmployee.lastName} ${selectedEmployee.firstName} ${
          selectedEmployee.middleName || ""
        }`.trim()
      );
    }
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <FormField
            control={form.control}
            name="employeeId"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Сотрудник</FormLabel>
                <Select
                  onValueChange={handleEmployeeChange}
                  defaultValue={field.value}
                >
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder={payrollsT('selectEmployee')} />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {employees
                      .filter((emp) => emp.status === "active")
                      .map((emp) => (
                        <SelectItem key={emp.id} value={emp.id}>
                          {emp.lastName} {emp.firstName} ({emp.position})
                        </SelectItem>
                      ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="type"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Тип платежа</FormLabel>
                <Select onValueChange={field.onChange} defaultValue={field.value}>
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder={payrollsT('selectType')} />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {payrollTypes.map((type) => (
                      <SelectItem key={type.value} value={type.value}>
                        {type.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <FormField
            control={form.control}
            name="period.month"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Месяц</FormLabel>
                <Select
                  onValueChange={(value) => field.onChange(Number(value))}
                  defaultValue={field.value?.toString()}
                >
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder={payrollsT('selectMonth')} />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {months.map((month) => (
                      <SelectItem key={month.value} value={month.value.toString()}>
                        {month.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="period.year"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Год</FormLabel>
                <FormControl>
                  <Input
                    type="number"
                    min={2020}
                    max={2100}
                    {...field}
                    onChange={(e) => field.onChange(Number(e.target.value))}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <div className="flex items-end">
            <Button
              type="button"
              variant="outline"
              onClick={handleCalculate}
              disabled={!form.getValues("employeeId") || isCalculating}
              className="w-full"
            >
              {isCalculating && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Рассчитать автоматически
            </Button>
          </div>
        </div>

        {/* Начисления */}
        <Card>
          <CardHeader>
            <CardTitle>Начисления</CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <FormField
              control={form.control}
              name="baseSalary"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Базовая зарплата</FormLabel>
                  <FormControl>
                    <Input
                      type="number"
                      {...field}
                      onChange={(e) => field.onChange(Number(e.target.value))}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="bonusAmount"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Бонус</FormLabel>
                  <FormControl>
                    <Input
                      type="number"
                      {...field}
                      onChange={(e) => field.onChange(Number(e.target.value))}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="overtimeAmount"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Сверхурочные</FormLabel>
                  <FormControl>
                    <Input
                      type="number"
                      {...field}
                      onChange={(e) => field.onChange(Number(e.target.value))}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="vacationPay"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Отпускные</FormLabel>
                  <FormControl>
                    <Input
                      type="number"
                      {...field}
                      onChange={(e) => field.onChange(Number(e.target.value))}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="sickLeavePay"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Больничный</FormLabel>
                  <FormControl>
                    <Input
                      type="number"
                      {...field}
                      onChange={(e) => field.onChange(Number(e.target.value))}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="otherPayments"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Прочие выплаты</FormLabel>
                  <FormControl>
                    <Input
                      type="number"
                      {...field}
                      onChange={(e) => field.onChange(Number(e.target.value))}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </CardContent>
        </Card>

        {/* Вычеты */}
        <Card>
          <CardHeader>
            <CardTitle>Вычеты</CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <FormField
              control={form.control}
              name="incomeTax"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>НДФЛ</FormLabel>
                  <FormControl>
                    <Input
                      type="number"
                      {...field}
                      onChange={(e) => field.onChange(Number(e.target.value))}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="socialTax"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Социальный налог</FormLabel>
                  <FormControl>
                    <Input
                      type="number"
                      {...field}
                      onChange={(e) => field.onChange(Number(e.target.value))}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="pensionContribution"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Пенсионные взносы</FormLabel>
                  <FormControl>
                    <Input
                      type="number"
                      {...field}
                      onChange={(e) => field.onChange(Number(e.target.value))}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="advancePayment"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Аванс</FormLabel>
                  <FormControl>
                    <Input
                      type="number"
                      {...field}
                      onChange={(e) => field.onChange(Number(e.target.value))}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="fines"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Штрафы</FormLabel>
                  <FormControl>
                    <Input
                      type="number"
                      {...field}
                      onChange={(e) => field.onChange(Number(e.target.value))}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="otherDeductions"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Прочие вычеты</FormLabel>
                  <FormControl>
                    <Input
                      type="number"
                      {...field}
                      onChange={(e) => field.onChange(Number(e.target.value))}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </CardContent>
        </Card>

        {/* Итоги */}
        <Card>
          <CardHeader>
            <CardTitle>Итоговые суммы</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <p className="text-sm text-muted-foreground">Всего начислено</p>
                <p className="text-2xl font-bold">
                  {formatCurrency(form.watch("totalAccrued"))}
                </p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Всего вычетов</p>
                <p className="text-2xl font-bold text-destructive">
                  {formatCurrency(form.watch("totalDeductions"))}
                </p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">К выплате</p>
                <p className="text-2xl font-bold text-green-600">
                  {formatCurrency(form.watch("netPay"))}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <FormField
            control={form.control}
            name="paymentMethod"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Способ оплаты</FormLabel>
                <Select onValueChange={field.onChange} defaultValue={field.value}>
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder={payrollsT('selectPaymentMethod')} />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {paymentMethods.map((method) => (
                      <SelectItem key={method.value} value={method.value}>
                        {method.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <FormField
          control={form.control}
          name="notes"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Примечания</FormLabel>
              <FormControl>
                <Textarea
                  placeholder={payrollsT('additionalInfo')}
                  className="resize-none"
                  {...field}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <div className="flex justify-end space-x-2">
          <Button type="button" variant="outline" onClick={onCancel}>
            Отмена
          </Button>
          <Button type="submit" disabled={isLoading}>
            {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            {payroll ? commonT('save') : commonT('create')}
          </Button>
        </div>
      </form>
    </Form>
  );
}