"use client";

import { useEffect, useState } from "react";
import { useTypedTranslations } from "@/lib/i18n";
import { Plus, Download, Upload, Users, DollarSign, UserCheck, UserX } from "lucide-react";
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
import { useEmployeeStore } from "@/lib/stores/employees.store";
import { EmployeeList } from "@/components/employees/employee-list";
import { EmployeeForm } from "@/components/employees/employee-form";
import { Employee, CreateEmployee } from "@/lib/schemas/employee.schema";
import { toast } from "sonner";
import { formatCurrency } from "@/lib/utils";

export default function EmployeesPage() {
  const employeesT = useTypedTranslations('employees');
  const commonT = useTypedTranslations('common');

  const {
    employees,
    statistics,
    departments,
    positions,
    isLoading,
    loadEmployees,
    loadStatistics,
    loadDepartments,
    loadPositions,
    addEmployee,
    editEmployee,
    removeEmployee,
    calculateSalary,
  } = useEmployeeStore();

  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [selectedEmployee, setSelectedEmployee] = useState<Employee | null>(null);
  const [activeTab, setActiveTab] = useState("all");

  useEffect(() => {
    loadEmployees();
    loadStatistics();
    loadDepartments();
    loadPositions();
  }, [loadEmployees, loadStatistics, loadDepartments, loadPositions]);

  const handleCreateEmployee = async (data: CreateEmployee) => {
    try {
      await addEmployee(data);
      toast.success(employeesT('employeeCreated'));
      setIsCreateDialogOpen(false);
      loadStatistics();
    } catch (error) {
      toast.error(`${commonT('error')}: Failed to create ${employeesT('employee')}`);
    }
  };

  const handleEditEmployee = async (data: CreateEmployee) => {
    if (!selectedEmployee) return;
    try {
      await editEmployee(selectedEmployee.id, data);
      toast.success(employeesT('employeeUpdated'));
      setIsEditDialogOpen(false);
      setSelectedEmployee(null);
      loadStatistics();
    } catch (error) {
      toast.error(`${commonT('error')}: Failed to update ${employeesT('employee')}`);
    }
  };

  const handleDeleteEmployee = async (employee: Employee) => {
    if (confirm(`Are you sure you want to ${commonT('delete')} ${employeesT('employee')} ${employee.lastName} ${employee.firstName}?`)) {
      try {
        await removeEmployee(employee.id);
        toast.success(employeesT('employeeDeleted'));
        loadStatistics();
      } catch (error) {
        toast.error(`${commonT('error')}: Failed to ${commonT('delete')} ${employeesT('employee')}`);
      }
    }
  };

  const handleViewEmployee = (employee: Employee) => {
    setSelectedEmployee(employee);
    // Здесь можно добавить отдельный диалог для просмотра
    toast.info(`${commonT('view')}: ${employee.lastName} ${employee.firstName}`);
  };

  const handleCalculateSalary = async (employee: Employee) => {
    try {
      const salary = await calculateSalary(employee.id);
      toast.success(
        <div>
          <p className="font-semibold">{employee.lastName} {employee.firstName}</p>
          <p>{employeesT('baseSalary')}: {formatCurrency(salary.baseSalary)}</p>
          <p>{employeesT('bonus')}: {formatCurrency(salary.bonusAmount)}</p>
          <p>Налоги: {formatCurrency(salary.totalDeductions)}</p>
          <p className="font-semibold">{employeesT('netSalary')}: {formatCurrency(salary.netSalary)}</p>
        </div>
      );
    } catch (error) {
      toast.error(`${commonT('error')}: Failed to calculate ${employeesT('salary')}`);
    }
  };

  const handleOpenEditDialog = (employee: Employee) => {
    setSelectedEmployee(employee);
    setIsEditDialogOpen(true);
  };

  const filteredEmployees = employees.filter((emp) => {
    if (activeTab === "all") return true;
    if (activeTab === "active") return emp.status === "active";
    if (activeTab === "on_leave") return emp.status === "on_leave";
    if (activeTab === "terminated") return emp.status === "terminated";
    return true;
  });

  return (
    <div className="container mx-auto">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-3xl font-bold">{employeesT('title')}</h1>
          <p className="text-muted-foreground">{employeesT('employeeManagement')}</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm">
            <Upload className="mr-2 h-4 w-4" />
            {commonT('import')}
          </Button>
          <Button variant="outline" size="sm">
            <Download className="mr-2 h-4 w-4" />
            {commonT('export')}
          </Button>
          <Button onClick={() => setIsCreateDialogOpen(true)}>
            <Plus className="mr-2 h-4 w-4" />
            {employeesT('createEmployee')}
          </Button>
        </div>
      </div>

      {/* Статистика */}
      <div className="grid gap-4 md:grid-cols-4 mb-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">{commonT('total')} {employeesT('title')}</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{statistics?.totalEmployees || 0}</div>
            <p className="text-xs text-muted-foreground">
              {statistics?.activeEmployees || 0} {commonT('active')}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">{employeesT('salary')} Fund</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {formatCurrency(statistics?.monthlySalaryExpense || 0)}
            </div>
            <p className="text-xs text-muted-foreground">per month</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">{employeesT('onLeave')}</CardTitle>
            <UserCheck className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{statistics?.onLeaveEmployees || 0}</div>
            <p className="text-xs text-muted-foreground">{employeesT('title')}</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">{employeesT('terminated')}</CardTitle>
            <UserX className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{statistics?.terminatedEmployees || 0}</div>
            <p className="text-xs text-muted-foreground">all time</p>
          </CardContent>
        </Card>
      </div>

      {/* Список сотрудников */}
      <Card>
        <CardHeader>
          <CardTitle>Список сотрудников</CardTitle>
          <CardDescription>Все сотрудники компании с возможностью фильтрации</CardDescription>
        </CardHeader>
        <CardContent>
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="mb-4">
              <TabsTrigger value="all">Все ({employees.length})</TabsTrigger>
              <TabsTrigger value="active">
                Активные ({employees.filter((e) => e.status === "active").length})
              </TabsTrigger>
              <TabsTrigger value="on_leave">
                В отпуске ({employees.filter((e) => e.status === "on_leave").length})
              </TabsTrigger>
              <TabsTrigger value="terminated">
                Уволенные ({employees.filter((e) => e.status === "terminated").length})
              </TabsTrigger>
            </TabsList>

            <TabsContent value={activeTab}>
              <EmployeeList
                employees={filteredEmployees}
                onView={handleViewEmployee}
                onEdit={handleOpenEditDialog}
                onDelete={handleDeleteEmployee}
                onCalculateSalary={handleCalculateSalary}
                isLoading={isLoading}
              />
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>

      {/* Диалог создания */}
      <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Новый сотрудник</DialogTitle>
            <DialogDescription>Заполните данные нового сотрудника</DialogDescription>
          </DialogHeader>
          <EmployeeForm
            onSubmit={handleCreateEmployee}
            onCancel={() => setIsCreateDialogOpen(false)}
            isLoading={isLoading}
            departments={departments}
            positions={positions}
          />
        </DialogContent>
      </Dialog>

      {/* Диалог редактирования */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Редактирование сотрудника</DialogTitle>
            <DialogDescription>Измените данные сотрудника</DialogDescription>
          </DialogHeader>
          {selectedEmployee && (
            <EmployeeForm
              employee={selectedEmployee}
              onSubmit={handleEditEmployee}
              onCancel={() => {
                setIsEditDialogOpen(false);
                setSelectedEmployee(null);
              }}
              isLoading={isLoading}
              departments={departments}
              positions={positions}
            />
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}