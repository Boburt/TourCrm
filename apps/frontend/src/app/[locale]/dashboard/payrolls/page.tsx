"use client";

import { useEffect, useState } from "react";
import {
  Plus,
  Download,
  Upload,
  FileText,
  TrendingUp,
  DollarSign,
  CheckCircle,
  XCircle,
  Calculator,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { usePayrollStore } from "@/lib/stores/payrolls.store";
import { useEmployeeStore } from "@/lib/stores/employees.store";
import { PayrollList } from "@/components/payrolls/payroll-list";
import { PayrollForm } from "@/components/payrolls/payroll-form";
import { Payroll, CreatePayroll } from "@/lib/schemas/payroll.schema";
import { toast } from "sonner";
import { formatCurrency } from "@/lib/utils";

export default function PayrollsPage() {
  const {
    payrolls,
    statistics,
    filters,
    isLoading,
    selectedPayrolls,
    loadPayrolls,
    loadStatistics,
    addPayroll,
    editPayroll,
    approve,
    markAsPaid,
    cancel,
    removePayroll,
    generateForPeriod,
    calculateForEmployee,
    bulkApprove,
    bulkPay,
    selectPayrolls,
    setFilters,
  } = usePayrollStore();

  const { employees, loadEmployees } = useEmployeeStore();

  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [selectedPayroll, setSelectedPayroll] = useState<Payroll | null>(null);
  const [activeTab, setActiveTab] = useState("all");
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth() + 1);
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());

  useEffect(() => {
    loadPayrolls();
    loadStatistics();
    loadEmployees();
  }, [loadPayrolls, loadStatistics, loadEmployees]);

  useEffect(() => {
    setFilters({ month: selectedMonth, year: selectedYear });
    loadPayrolls({ month: selectedMonth, year: selectedYear });
  }, [selectedMonth, selectedYear, setFilters, loadPayrolls]);

  const handleCreatePayroll = async (data: CreatePayroll) => {
    try {
      await addPayroll(data);
      toast.success("Зарплатная ведомость создана");
      setIsCreateDialogOpen(false);
      loadStatistics();
    } catch (error) {
      toast.error("Ошибка при создании ведомости");
    }
  };

  const handleEditPayroll = async (data: CreatePayroll) => {
    if (!selectedPayroll) return;
    try {
      await editPayroll(selectedPayroll.id, data);
      toast.success("Ведомость обновлена");
      setIsEditDialogOpen(false);
      setSelectedPayroll(null);
      loadStatistics();
    } catch (error) {
      toast.error("Ошибка при обновлении ведомости");
    }
  };

  const handleDeletePayroll = async (payroll: Payroll) => {
    if (confirm(`Вы уверены, что хотите удалить эту ведомость?`)) {
      try {
        await removePayroll(payroll.id);
        toast.success("Ведомость удалена");
        loadStatistics();
      } catch (error) {
        toast.error("Ошибка при удалении ведомости");
      }
    }
  };

  const handleApprovePayroll = async (payroll: Payroll) => {
    try {
      await approve(payroll.id, "Администратор");
      toast.success("Ведомость утверждена");
      loadStatistics();
    } catch (error) {
      toast.error("Ошибка при утверждении");
    }
  };

  const handlePayPayroll = async (payroll: Payroll) => {
    try {
      await markAsPaid(payroll.id, "Финансовый отдел");
      toast.success("Ведомость оплачена");
      loadStatistics();
    } catch (error) {
      toast.error("Ошибка при оплате");
    }
  };

  const handleCancelPayroll = async (payroll: Payroll) => {
    if (confirm(`Вы уверены, что хотите отменить эту ведомость?`)) {
      try {
        await cancel(payroll.id);
        toast.success("Ведомость отменена");
        loadStatistics();
      } catch (error) {
        toast.error("Ошибка при отмене");
      }
    }
  };

  const handleViewPayroll = (payroll: Payroll) => {
    setSelectedPayroll(payroll);
    toast.info(`Просмотр ведомости для ${payroll.employeeName}`);
  };

  const handleOpenEditDialog = (payroll: Payroll) => {
    setSelectedPayroll(payroll);
    setIsEditDialogOpen(true);
  };

  const handleGeneratePayrolls = async () => {
    if (
      confirm(
        `Сгенерировать ведомости для всех активных сотрудников за ${selectedMonth}/${selectedYear}?`
      )
    ) {
      try {
        await generateForPeriod(selectedMonth, selectedYear);
        toast.success("Ведомости сгенерированы");
        loadStatistics();
      } catch (error) {
        toast.error("Ошибка при генерации");
      }
    }
  };

  const handleBulkApprove = async () => {
    if (selectedPayrolls.length === 0) {
      toast.error("Выберите ведомости для утверждения");
      return;
    }
    try {
      await bulkApprove(selectedPayrolls, "Администратор");
      toast.success(`Утверждено ведомостей: ${selectedPayrolls.length}`);
      selectPayrolls([]);
    } catch (error) {
      toast.error("Ошибка при массовом утверждении");
    }
  };

  const handleBulkPay = async () => {
    if (selectedPayrolls.length === 0) {
      toast.error("Выберите ведомости для оплаты");
      return;
    }
    try {
      await bulkPay(selectedPayrolls, "Финансовый отдел");
      toast.success(`Оплачено ведомостей: ${selectedPayrolls.length}`);
      selectPayrolls([]);
    } catch (error) {
      toast.error("Ошибка при массовой оплате");
    }
  };

  const filteredPayrolls = payrolls.filter((p) => {
    if (activeTab === "all") return true;
    if (activeTab === "draft") return p.status === "draft";
    if (activeTab === "approved") return p.status === "approved";
    if (activeTab === "paid") return p.status === "paid";
    if (activeTab === "cancelled") return p.status === "cancelled";
    return true;
  });

  const months = [
    "Январь",
    "Февраль",
    "Март",
    "Апрель",
    "Май",
    "Июнь",
    "Июль",
    "Август",
    "Сентябрь",
    "Октябрь",
    "Ноябрь",
    "Декабрь",
  ];

  return (
    <div className="container mx-auto">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-3xl font-bold">Зарплатные ведомости</h1>
          <p className="text-muted-foreground">Управление выплатами сотрудникам</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={handleGeneratePayrolls}>
            <Calculator className="mr-2 h-4 w-4" />
            Генерировать
          </Button>
          <Button variant="outline" size="sm">
            <Download className="mr-2 h-4 w-4" />
            Экспорт
          </Button>
          <Button onClick={() => setIsCreateDialogOpen(true)}>
            <Plus className="mr-2 h-4 w-4" />
            Новая ведомость
          </Button>
        </div>
      </div>

      {/* Фильтры по периоду */}
      <div className="flex gap-4 mb-6">
        <Select
          value={selectedMonth.toString()}
          onValueChange={(value) => setSelectedMonth(Number(value))}
        >
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder="Выберите месяц" />
          </SelectTrigger>
          <SelectContent>
            {months.map((month, index) => (
              <SelectItem key={index + 1} value={(index + 1).toString()}>
                {month}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select
          value={selectedYear.toString()}
          onValueChange={(value) => setSelectedYear(Number(value))}
        >
          <SelectTrigger className="w-[120px]">
            <SelectValue placeholder="Год" />
          </SelectTrigger>
          <SelectContent>
            {[2023, 2024, 2025].map((year) => (
              <SelectItem key={year} value={year.toString()}>
                {year}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        {selectedPayrolls.length > 0 && (
          <div className="flex gap-2 ml-auto">
            <Button variant="outline" size="sm" onClick={handleBulkApprove}>
              <CheckCircle className="mr-2 h-4 w-4" />
              Утвердить выбранные ({selectedPayrolls.length})
            </Button>
            <Button variant="outline" size="sm" onClick={handleBulkPay}>
              <DollarSign className="mr-2 h-4 w-4" />
              Оплатить выбранные ({selectedPayrolls.length})
            </Button>
          </div>
        )}
      </div>

      {/* Статистика */}
      <div className="grid gap-4 md:grid-cols-4 mb-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Всего ведомостей</CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{statistics?.totalPayrolls || 0}</div>
            <p className="text-xs text-muted-foreground">
              {statistics?.currentMonthPayrolls || 0} в этом месяце
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Расходы за месяц</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {formatCurrency(statistics?.currentMonthExpense || 0)}
            </div>
            <p className="text-xs text-muted-foreground">
              {months[selectedMonth - 1]} {selectedYear}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Годовые расходы</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {formatCurrency(statistics?.yearlyExpense || 0)}
            </div>
            <p className="text-xs text-muted-foreground">{selectedYear} год</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Средняя зарплата</CardTitle>
            <Calculator className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {formatCurrency(statistics?.averageSalary || 0)}
            </div>
            <p className="text-xs text-muted-foreground">по оплаченным</p>
          </CardContent>
        </Card>
      </div>

      {/* Список ведомостей */}
      <Card>
        <CardHeader>
          <CardTitle>Зарплатные ведомости</CardTitle>
          <CardDescription>
            Период: {months[selectedMonth - 1]} {selectedYear}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="mb-4">
              <TabsTrigger value="all">Все ({filteredPayrolls.length})</TabsTrigger>
              <TabsTrigger value="draft">
                Черновики ({payrolls.filter((p) => p.status === "draft").length})
              </TabsTrigger>
              <TabsTrigger value="approved">
                Утверждены ({payrolls.filter((p) => p.status === "approved").length})
              </TabsTrigger>
              <TabsTrigger value="paid">
                Оплачены ({payrolls.filter((p) => p.status === "paid").length})
              </TabsTrigger>
              <TabsTrigger value="cancelled">
                Отменены ({payrolls.filter((p) => p.status === "cancelled").length})
              </TabsTrigger>
            </TabsList>

            <TabsContent value={activeTab}>
              <PayrollList
                payrolls={filteredPayrolls}
                onView={handleViewPayroll}
                onEdit={handleOpenEditDialog}
                onDelete={handleDeletePayroll}
                onApprove={handleApprovePayroll}
                onPay={handlePayPayroll}
                onCancel={handleCancelPayroll}
                onSelectionChange={selectPayrolls}
                isLoading={isLoading}
                enableSelection={activeTab === "draft" || activeTab === "approved"}
              />
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>

      {/* Диалог создания */}
      <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Новая зарплатная ведомость</DialogTitle>
            <DialogDescription>Создать новую ведомость для сотрудника</DialogDescription>
          </DialogHeader>
          <PayrollForm
            employees={employees}
            onSubmit={handleCreatePayroll}
            onCancel={() => setIsCreateDialogOpen(false)}
            onCalculate={calculateForEmployee}
            isLoading={isLoading}
          />
        </DialogContent>
      </Dialog>

      {/* Диалог редактирования */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Редактирование ведомости</DialogTitle>
            <DialogDescription>Измените данные ведомости</DialogDescription>
          </DialogHeader>
          {selectedPayroll && (
            <PayrollForm
              payroll={selectedPayroll}
              employees={employees}
              onSubmit={handleEditPayroll}
              onCancel={() => {
                setIsEditDialogOpen(false);
                setSelectedPayroll(null);
              }}
              onCalculate={calculateForEmployee}
              isLoading={isLoading}
            />
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}