"use client";

import { useEffect, useState } from "react";
import { useTypedTranslations } from "@/lib/i18n";
import {
  TrendingUp,
  TrendingDown,
  DollarSign,
  FileText,
  Calendar,
  Building,
  Car,
  CreditCard,
  Users,
  Download,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { usePayrollStore } from "@/lib/stores/payrolls.store";
import { formatCurrency } from "@/lib/utils";
import { format } from "date-fns";

export default function BalanceSheetPage() {
  const financeT = useTypedTranslations('finance');
  const commonT = useTypedTranslations('common');

  const { balanceSheet, isLoading, loadCurrentBalanceSheet } = usePayrollStore();
  const [activeTab, setActiveTab] = useState("overview");

  useEffect(() => {
    loadCurrentBalanceSheet();
  }, [loadCurrentBalanceSheet]);

  if (isLoading) {
    return (
      <div className="container mx-auto py-6">
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
            <p className="mt-4 text-muted-foreground">{commonT('loading')} {financeT('balanceSheet')}...</p>
          </div>
        </div>
      </div>
    );
  }

  if (!balanceSheet) {
    return (
      <div className="container mx-auto py-6">
        <div className="text-center">
          <p className="text-muted-foreground">{financeT('balanceSheet')} не найден</p>
        </div>
      </div>
    );
  }

  const totalEquityPercent =
    (balanceSheet.equity.totalEquity / balanceSheet.assets.totalAssets) * 100;
  const totalLiabilitiesPercent =
    (balanceSheet.liabilities.totalLiabilities / balanceSheet.assets.totalAssets) * 100;

  const isBalanced =
    Math.abs(balanceSheet.assets.totalAssets - balanceSheet.totalLiabilitiesAndEquity) < 1;

  return (
    <div className="container mx-auto">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-3xl font-bold">{financeT('balanceSheet')}</h1>
          <p className="text-muted-foreground">
            Период: {format(balanceSheet.period.startDate, "dd.MM.yyyy")} -{" "}
            {format(balanceSheet.period.endDate, "dd.MM.yyyy")}
          </p>
        </div>
        <Button>
          <Download className="mr-2 h-4 w-4" />
          {commonT('export')} в Excel
        </Button>
      </div>

      {/* Основные показатели */}
      <div className="grid gap-4 md:grid-cols-3 mb-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">{financeT('assets')}</CardTitle>
            <TrendingUp className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {formatCurrency(balanceSheet.assets.totalAssets)}
            </div>
            <div className="mt-2 space-y-1">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Текущие</span>
                <span>{formatCurrency(balanceSheet.assets.currentAssets.total)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Основные</span>
                <span>{formatCurrency(balanceSheet.assets.fixedAssets.total)}</span>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">{financeT('liabilities')}</CardTitle>
            <TrendingDown className="h-4 w-4 text-red-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {formatCurrency(balanceSheet.liabilities.totalLiabilities)}
            </div>
            <div className="mt-2 space-y-1">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Краткосрочные</span>
                <span>{formatCurrency(balanceSheet.liabilities.currentLiabilities.total)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Долгосрочные</span>
                <span>
                  {formatCurrency(balanceSheet.liabilities.longTermLiabilities.total)}
                </span>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">{financeT('equity')}</CardTitle>
            <DollarSign className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {formatCurrency(balanceSheet.equity.totalEquity)}
            </div>
            <div className="mt-2">
              <Progress value={totalEquityPercent} className="h-2" />
              <p className="text-xs text-muted-foreground mt-1">
                {totalEquityPercent.toFixed(1)}% от активов
              </p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Проверка баланса */}
      {!isBalanced && (
        <Card className="mb-6 border-yellow-500">
          <CardHeader>
            <CardTitle className="text-yellow-600">Внимание: Баланс не сходится</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">
              Разница между активами и пассивами:{" "}
              {formatCurrency(
                Math.abs(balanceSheet.assets.totalAssets - balanceSheet.totalLiabilitiesAndEquity)
              )}
            </p>
          </CardContent>
        </Card>
      )}

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="mb-4">
          <TabsTrigger value="overview">Обзор</TabsTrigger>
          <TabsTrigger value="assets">Активы</TabsTrigger>
          <TabsTrigger value="liabilities">Обязательства</TabsTrigger>
          <TabsTrigger value="equity">Капитал</TabsTrigger>
        </TabsList>

        <TabsContent value="overview">
          <div className="grid gap-4 md:grid-cols-2">
            {/* График активов */}
            <Card>
              <CardHeader>
                <CardTitle>Структура активов</CardTitle>
                <CardDescription>Распределение активов компании</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div>
                    <div className="flex justify-between mb-1">
                      <span className="text-sm">Денежные средства</span>
                      <span className="text-sm font-medium">
                        {formatCurrency(balanceSheet.assets.currentAssets.cash)}
                      </span>
                    </div>
                    <Progress
                      value={
                        (balanceSheet.assets.currentAssets.cash /
                          balanceSheet.assets.totalAssets) *
                        100
                      }
                      className="h-2"
                    />
                  </div>
                  <div>
                    <div className="flex justify-between mb-1">
                      <span className="text-sm">Банковские счета</span>
                      <span className="text-sm font-medium">
                        {formatCurrency(balanceSheet.assets.currentAssets.bankAccounts)}
                      </span>
                    </div>
                    <Progress
                      value={
                        (balanceSheet.assets.currentAssets.bankAccounts /
                          balanceSheet.assets.totalAssets) *
                        100
                      }
                      className="h-2"
                    />
                  </div>
                  <div>
                    <div className="flex justify-between mb-1">
                      <span className="text-sm">Дебиторская задолженность</span>
                      <span className="text-sm font-medium">
                        {formatCurrency(balanceSheet.assets.currentAssets.accountsReceivable)}
                      </span>
                    </div>
                    <Progress
                      value={
                        (balanceSheet.assets.currentAssets.accountsReceivable /
                          balanceSheet.assets.totalAssets) *
                        100
                      }
                      className="h-2"
                    />
                  </div>
                  <div>
                    <div className="flex justify-between mb-1">
                      <span className="text-sm">Основные средства</span>
                      <span className="text-sm font-medium">
                        {formatCurrency(balanceSheet.assets.fixedAssets.total)}
                      </span>
                    </div>
                    <Progress
                      value={
                        (balanceSheet.assets.fixedAssets.total /
                          balanceSheet.assets.totalAssets) *
                        100
                      }
                      className="h-2"
                    />
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* График пассивов */}
            <Card>
              <CardHeader>
                <CardTitle>Структура пассивов</CardTitle>
                <CardDescription>Источники финансирования</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div>
                    <div className="flex justify-between mb-1">
                      <span className="text-sm">Кредиторская задолженность</span>
                      <span className="text-sm font-medium">
                        {formatCurrency(balanceSheet.liabilities.currentLiabilities.accountsPayable)}
                      </span>
                    </div>
                    <Progress
                      value={
                        (balanceSheet.liabilities.currentLiabilities.accountsPayable /
                          balanceSheet.totalLiabilitiesAndEquity) *
                        100
                      }
                      className="h-2"
                    />
                  </div>
                  <div>
                    <div className="flex justify-between mb-1">
                      <span className="text-sm">Задолженность по зарплате</span>
                      <span className="text-sm font-medium">
                        {formatCurrency(balanceSheet.liabilities.currentLiabilities.salariesPayable)}
                      </span>
                    </div>
                    <Progress
                      value={
                        (balanceSheet.liabilities.currentLiabilities.salariesPayable /
                          balanceSheet.totalLiabilitiesAndEquity) *
                        100
                      }
                      className="h-2"
                    />
                  </div>
                  <div>
                    <div className="flex justify-between mb-1">
                      <span className="text-sm">Долгосрочные кредиты</span>
                      <span className="text-sm font-medium">
                        {formatCurrency(balanceSheet.liabilities.longTermLiabilities.longTermDebt)}
                      </span>
                    </div>
                    <Progress
                      value={
                        (balanceSheet.liabilities.longTermLiabilities.longTermDebt /
                          balanceSheet.totalLiabilitiesAndEquity) *
                        100
                      }
                      className="h-2"
                    />
                  </div>
                  <div>
                    <div className="flex justify-between mb-1">
                      <span className="text-sm">Собственный капитал</span>
                      <span className="text-sm font-medium">
                        {formatCurrency(balanceSheet.equity.totalEquity)}
                      </span>
                    </div>
                    <Progress
                      value={
                        (balanceSheet.equity.totalEquity / balanceSheet.totalLiabilitiesAndEquity) *
                        100
                      }
                      className="h-2"
                    />
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="assets">
          <Card>
            <CardHeader>
              <CardTitle>Детализация активов</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Статья</TableHead>
                    <TableHead className="text-right">Сумма</TableHead>
                    <TableHead className="text-right">% от активов</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  <TableRow className="font-semibold">
                    <TableCell>ТЕКУЩИЕ АКТИВЫ</TableCell>
                    <TableCell className="text-right">
                      {formatCurrency(balanceSheet.assets.currentAssets.total)}
                    </TableCell>
                    <TableCell className="text-right">
                      {(
                        (balanceSheet.assets.currentAssets.total /
                          balanceSheet.assets.totalAssets) *
                        100
                      ).toFixed(1)}
                      %
                    </TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell className="pl-8">Денежные средства</TableCell>
                    <TableCell className="text-right">
                      {formatCurrency(balanceSheet.assets.currentAssets.cash)}
                    </TableCell>
                    <TableCell className="text-right">
                      {(
                        (balanceSheet.assets.currentAssets.cash /
                          balanceSheet.assets.totalAssets) *
                        100
                      ).toFixed(1)}
                      %
                    </TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell className="pl-8">Банковские счета</TableCell>
                    <TableCell className="text-right">
                      {formatCurrency(balanceSheet.assets.currentAssets.bankAccounts)}
                    </TableCell>
                    <TableCell className="text-right">
                      {(
                        (balanceSheet.assets.currentAssets.bankAccounts /
                          balanceSheet.assets.totalAssets) *
                        100
                      ).toFixed(1)}
                      %
                    </TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell className="pl-8">Дебиторская задолженность</TableCell>
                    <TableCell className="text-right">
                      {formatCurrency(balanceSheet.assets.currentAssets.accountsReceivable)}
                    </TableCell>
                    <TableCell className="text-right">
                      {(
                        (balanceSheet.assets.currentAssets.accountsReceivable /
                          balanceSheet.assets.totalAssets) *
                        100
                      ).toFixed(1)}
                      %
                    </TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell className="pl-8">Авансовые платежи</TableCell>
                    <TableCell className="text-right">
                      {formatCurrency(balanceSheet.assets.currentAssets.prepaidExpenses)}
                    </TableCell>
                    <TableCell className="text-right">
                      {(
                        (balanceSheet.assets.currentAssets.prepaidExpenses /
                          balanceSheet.assets.totalAssets) *
                        100
                      ).toFixed(1)}
                      %
                    </TableCell>
                  </TableRow>

                  <TableRow className="font-semibold">
                    <TableCell>ОСНОВНЫЕ СРЕДСТВА</TableCell>
                    <TableCell className="text-right">
                      {formatCurrency(balanceSheet.assets.fixedAssets.total)}
                    </TableCell>
                    <TableCell className="text-right">
                      {(
                        (balanceSheet.assets.fixedAssets.total /
                          balanceSheet.assets.totalAssets) *
                        100
                      ).toFixed(1)}
                      %
                    </TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell className="pl-8">Недвижимость и оборудование</TableCell>
                    <TableCell className="text-right">
                      {formatCurrency(balanceSheet.assets.fixedAssets.propertyEquipment)}
                    </TableCell>
                    <TableCell className="text-right">
                      {(
                        (balanceSheet.assets.fixedAssets.propertyEquipment /
                          balanceSheet.assets.totalAssets) *
                        100
                      ).toFixed(1)}
                      %
                    </TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell className="pl-8">Транспорт</TableCell>
                    <TableCell className="text-right">
                      {formatCurrency(balanceSheet.assets.fixedAssets.vehicles)}
                    </TableCell>
                    <TableCell className="text-right">
                      {(
                        (balanceSheet.assets.fixedAssets.vehicles /
                          balanceSheet.assets.totalAssets) *
                        100
                      ).toFixed(1)}
                      %
                    </TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell className="pl-8">Нематериальные активы</TableCell>
                    <TableCell className="text-right">
                      {formatCurrency(balanceSheet.assets.fixedAssets.intangibleAssets)}
                    </TableCell>
                    <TableCell className="text-right">
                      {(
                        (balanceSheet.assets.fixedAssets.intangibleAssets /
                          balanceSheet.assets.totalAssets) *
                        100
                      ).toFixed(1)}
                      %
                    </TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell className="pl-8">Амортизация</TableCell>
                    <TableCell className="text-right text-destructive">
                      -{formatCurrency(balanceSheet.assets.fixedAssets.depreciation)}
                    </TableCell>
                    <TableCell className="text-right">
                      -{(
                        (balanceSheet.assets.fixedAssets.depreciation /
                          balanceSheet.assets.totalAssets) *
                        100
                      ).toFixed(1)}
                      %
                    </TableCell>
                  </TableRow>

                  <TableRow className="font-bold border-t-2">
                    <TableCell>ВСЕГО АКТИВОВ</TableCell>
                    <TableCell className="text-right">
                      {formatCurrency(balanceSheet.assets.totalAssets)}
                    </TableCell>
                    <TableCell className="text-right">100.0%</TableCell>
                  </TableRow>
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="liabilities">
          <Card>
            <CardHeader>
              <CardTitle>Детализация обязательств</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Статья</TableHead>
                    <TableHead className="text-right">Сумма</TableHead>
                    <TableHead className="text-right">% от пассивов</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  <TableRow className="font-semibold">
                    <TableCell>КРАТКОСРОЧНЫЕ ОБЯЗАТЕЛЬСТВА</TableCell>
                    <TableCell className="text-right">
                      {formatCurrency(balanceSheet.liabilities.currentLiabilities.total)}
                    </TableCell>
                    <TableCell className="text-right">
                      {(
                        (balanceSheet.liabilities.currentLiabilities.total /
                          balanceSheet.totalLiabilitiesAndEquity) *
                        100
                      ).toFixed(1)}
                      %
                    </TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell className="pl-8">Кредиторская задолженность</TableCell>
                    <TableCell className="text-right">
                      {formatCurrency(balanceSheet.liabilities.currentLiabilities.accountsPayable)}
                    </TableCell>
                    <TableCell className="text-right">
                      {(
                        (balanceSheet.liabilities.currentLiabilities.accountsPayable /
                          balanceSheet.totalLiabilitiesAndEquity) *
                        100
                      ).toFixed(1)}
                      %
                    </TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell className="pl-8">Задолженность по зарплате</TableCell>
                    <TableCell className="text-right">
                      {formatCurrency(balanceSheet.liabilities.currentLiabilities.salariesPayable)}
                    </TableCell>
                    <TableCell className="text-right">
                      {(
                        (balanceSheet.liabilities.currentLiabilities.salariesPayable /
                          balanceSheet.totalLiabilitiesAndEquity) *
                        100
                      ).toFixed(1)}
                      %
                    </TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell className="pl-8">Налоговые обязательства</TableCell>
                    <TableCell className="text-right">
                      {formatCurrency(balanceSheet.liabilities.currentLiabilities.taxesPayable)}
                    </TableCell>
                    <TableCell className="text-right">
                      {(
                        (balanceSheet.liabilities.currentLiabilities.taxesPayable /
                          balanceSheet.totalLiabilitiesAndEquity) *
                        100
                      ).toFixed(1)}
                      %
                    </TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell className="pl-8">Краткосрочные кредиты</TableCell>
                    <TableCell className="text-right">
                      {formatCurrency(balanceSheet.liabilities.currentLiabilities.shortTermDebt)}
                    </TableCell>
                    <TableCell className="text-right">
                      {(
                        (balanceSheet.liabilities.currentLiabilities.shortTermDebt /
                          balanceSheet.totalLiabilitiesAndEquity) *
                        100
                      ).toFixed(1)}
                      %
                    </TableCell>
                  </TableRow>

                  <TableRow className="font-semibold">
                    <TableCell>ДОЛГОСРОЧНЫЕ ОБЯЗАТЕЛЬСТВА</TableCell>
                    <TableCell className="text-right">
                      {formatCurrency(balanceSheet.liabilities.longTermLiabilities.total)}
                    </TableCell>
                    <TableCell className="text-right">
                      {(
                        (balanceSheet.liabilities.longTermLiabilities.total /
                          balanceSheet.totalLiabilitiesAndEquity) *
                        100
                      ).toFixed(1)}
                      %
                    </TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell className="pl-8">Долгосрочные кредиты</TableCell>
                    <TableCell className="text-right">
                      {formatCurrency(balanceSheet.liabilities.longTermLiabilities.longTermDebt)}
                    </TableCell>
                    <TableCell className="text-right">
                      {(
                        (balanceSheet.liabilities.longTermLiabilities.longTermDebt /
                          balanceSheet.totalLiabilitiesAndEquity) *
                        100
                      ).toFixed(1)}
                      %
                    </TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell className="pl-8">Прочие обязательства</TableCell>
                    <TableCell className="text-right">
                      {formatCurrency(balanceSheet.liabilities.longTermLiabilities.otherLiabilities)}
                    </TableCell>
                    <TableCell className="text-right">
                      {(
                        (balanceSheet.liabilities.longTermLiabilities.otherLiabilities /
                          balanceSheet.totalLiabilitiesAndEquity) *
                        100
                      ).toFixed(1)}
                      %
                    </TableCell>
                  </TableRow>

                  <TableRow className="font-bold border-t">
                    <TableCell>ВСЕГО ОБЯЗАТЕЛЬСТВ</TableCell>
                    <TableCell className="text-right">
                      {formatCurrency(balanceSheet.liabilities.totalLiabilities)}
                    </TableCell>
                    <TableCell className="text-right">
                      {(
                        (balanceSheet.liabilities.totalLiabilities /
                          balanceSheet.totalLiabilitiesAndEquity) *
                        100
                      ).toFixed(1)}
                      %
                    </TableCell>
                  </TableRow>
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="equity">
          <Card>
            <CardHeader>
              <CardTitle>Детализация капитала</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Статья</TableHead>
                    <TableHead className="text-right">Сумма</TableHead>
                    <TableHead className="text-right">% от пассивов</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  <TableRow>
                    <TableCell>Уставный капитал</TableCell>
                    <TableCell className="text-right">
                      {formatCurrency(balanceSheet.equity.shareCapital)}
                    </TableCell>
                    <TableCell className="text-right">
                      {(
                        (balanceSheet.equity.shareCapital /
                          balanceSheet.totalLiabilitiesAndEquity) *
                        100
                      ).toFixed(1)}
                      %
                    </TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell>Нераспределенная прибыль</TableCell>
                    <TableCell className="text-right">
                      {formatCurrency(balanceSheet.equity.retainedEarnings)}
                    </TableCell>
                    <TableCell className="text-right">
                      {(
                        (balanceSheet.equity.retainedEarnings /
                          balanceSheet.totalLiabilitiesAndEquity) *
                        100
                      ).toFixed(1)}
                      %
                    </TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell>Прибыль текущего года</TableCell>
                    <TableCell
                      className={`text-right ${
                        balanceSheet.equity.currentYearProfit < 0
                          ? "text-destructive"
                          : "text-green-600"
                      }`}
                    >
                      {formatCurrency(balanceSheet.equity.currentYearProfit)}
                    </TableCell>
                    <TableCell className="text-right">
                      {(
                        (balanceSheet.equity.currentYearProfit /
                          balanceSheet.totalLiabilitiesAndEquity) *
                        100
                      ).toFixed(1)}
                      %
                    </TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell>Резервы</TableCell>
                    <TableCell className="text-right">
                      {formatCurrency(balanceSheet.equity.reserves)}
                    </TableCell>
                    <TableCell className="text-right">
                      {(
                        (balanceSheet.equity.reserves /
                          balanceSheet.totalLiabilitiesAndEquity) *
                        100
                      ).toFixed(1)}
                      %
                    </TableCell>
                  </TableRow>

                  <TableRow className="font-bold border-t">
                    <TableCell>ВСЕГО КАПИТАЛА</TableCell>
                    <TableCell className="text-right">
                      {formatCurrency(balanceSheet.equity.totalEquity)}
                    </TableCell>
                    <TableCell className="text-right">
                      {(
                        (balanceSheet.equity.totalEquity /
                          balanceSheet.totalLiabilitiesAndEquity) *
                        100
                      ).toFixed(1)}
                      %
                    </TableCell>
                  </TableRow>

                  <TableRow className="font-bold border-t-2">
                    <TableCell>ВСЕГО ОБЯЗАТЕЛЬСТВ И КАПИТАЛА</TableCell>
                    <TableCell className="text-right">
                      {formatCurrency(balanceSheet.totalLiabilitiesAndEquity)}
                    </TableCell>
                    <TableCell className="text-right">100.0%</TableCell>
                  </TableRow>
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}