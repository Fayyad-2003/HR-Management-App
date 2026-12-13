<!DOCTYPE html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="robots" content="noindex, nofollow">
    <title>Payslip {{ $payslip->period_start->format('F Y') }} - {{ $payslip->employee->full_name }}</title>
    <style>
        :root {
            color-scheme: light;
            font-family: Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
            color: #23313f;
            background: #f3f6f8;
        }

        * { box-sizing: border-box; }

        body { margin: 0; padding: 32px 16px; }

        .actions {
            width: min(860px, 100%);
            margin: 0 auto 16px;
            display: flex;
            justify-content: space-between;
            align-items: center;
            gap: 12px;
        }

        .actions a, .actions button {
            border: 0;
            border-radius: 9px;
            padding: 10px 14px;
            color: #425364;
            background: #e7edf1;
            font: inherit;
            text-decoration: none;
            cursor: pointer;
        }

        .actions button { color: #fff; background: #426d77; }

        .sheet {
            width: min(860px, 100%);
            margin: 0 auto;
            padding: 48px;
            border: 1px solid #e1e8ec;
            border-radius: 18px;
            background: #fff;
            box-shadow: 0 12px 36px rgb(30 55 70 / 7%);
        }

        .topline {
            display: flex;
            justify-content: space-between;
            gap: 24px;
            padding-bottom: 28px;
            border-bottom: 1px solid #e7edf0;
        }

        .brand { color: #426d77; font-size: 13px; font-weight: 700; letter-spacing: .12em; text-transform: uppercase; }
        h1 { margin: 10px 0 4px; font-size: 30px; letter-spacing: -.04em; }
        .muted { color: #71808d; font-size: 14px; }
        .period { text-align: right; }
        .period strong { display: block; margin-top: 6px; font-size: 18px; }

        .employee {
            display: grid;
            grid-template-columns: repeat(2, minmax(0, 1fr));
            gap: 22px;
            margin: 28px 0;
            padding: 22px;
            border-radius: 12px;
            background: #f6f8f9;
        }

        .label { display: block; margin-bottom: 5px; color: #71808d; font-size: 12px; }
        .value { font-size: 14px; font-weight: 600; }
        table { width: 100%; border-collapse: collapse; }
        th, td { padding: 15px 12px; border-bottom: 1px solid #e7edf0; text-align: left; }
        th { color: #71808d; font-size: 12px; font-weight: 600; text-transform: uppercase; letter-spacing: .06em; }
        .amount { text-align: right; font-variant-numeric: tabular-nums; }

        .net {
            display: flex;
            justify-content: space-between;
            align-items: center;
            gap: 20px;
            margin-top: 24px;
            padding: 20px 22px;
            border-radius: 12px;
            color: #315d52;
            background: #edf6f1;
        }

        .net strong { font-size: 22px; font-variant-numeric: tabular-nums; }
        .note { margin: 24px 0 0; color: #71808d; font-size: 12px; }

        @media (max-width: 600px) {
            body { padding: 18px 10px; }
            .sheet { padding: 26px 18px; }
            .topline { flex-direction: column; }
            .period { text-align: left; }
            .employee { grid-template-columns: 1fr; gap: 16px; }
        }

        @media print {
            @page { size: letter; margin: 16mm; }
            :root { background: #fff; }
            body { padding: 0; }
            .actions { display: none; }
            .sheet { width: 100%; padding: 0; border: 0; border-radius: 0; box-shadow: none; }
        }
    </style>
</head>
<body>
    <nav class="actions" aria-label="Payslip actions">
        <a href="{{ route('payslips.index') }}">Back to payslips</a>
        <button type="button" onclick="window.print()">Print payslip</button>
    </nav>

    <main class="sheet">
        <header class="topline">
            <div>
                <span class="brand">{{ config('app.name', 'HR Management') }}</span>
                <h1>Payslip</h1>
                <span class="muted">Employee compensation statement</span>
            </div>
            <div class="period">
                <span class="label">Pay period</span>
                <strong>{{ $payslip->period_start->format('F j') }} – {{ $payslip->period_end->format('F j, Y') }}</strong>
                <span class="muted">Issued {{ $payslip->issued_at?->format('F j, Y') ?? '—' }}</span>
            </div>
        </header>

        <section class="employee" aria-label="Employee details">
            <div>
                <span class="label">Employee</span>
                <span class="value">{{ $payslip->employee->full_name }}</span>
            </div>
            <div>
                <span class="label">Employee ID</span>
                <span class="value">#{{ $payslip->employee->id }}</span>
            </div>
            <div>
                <span class="label">Email</span>
                <span class="value">{{ $payslip->employee->email }}</span>
            </div>
            <div>
                <span class="label">Department / position</span>
                <span class="value">
                    {{ $payslip->employee->department?->name ?? '—' }}
                    /
                    {{ $payslip->employee->position?->title ?? '—' }}
                </span>
            </div>
        </section>

        <table>
            <thead>
                <tr>
                    <th scope="col">Pay item</th>
                    <th scope="col" class="amount">Amount</th>
                </tr>
            </thead>
            <tbody>
                <tr>
                    <td>Gross pay</td>
                    <td class="amount">{{ number_format((float) $payslip->gross_pay, 2) }}</td>
                </tr>
                <tr>
                    <td>Deductions</td>
                    <td class="amount">−{{ number_format((float) $payslip->deductions, 2) }}</td>
                </tr>
            </tbody>
        </table>

        <section class="net" aria-label="Net pay">
            <div>
                <span class="label">Net pay</span>
                <span class="muted">Gross pay less deductions</span>
            </div>
            <strong>{{ number_format((float) $payslip->net_pay, 2) }}</strong>
        </section>

        <p class="note">This statement is generated from the payroll records for the period shown above.</p>
    </main>
</body>
</html>
