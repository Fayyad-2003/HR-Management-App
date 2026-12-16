<!DOCTYPE html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}">
<head>
    <meta charset="utf-8">
    <title>{{ $title }}</title>
    <style>
        @page { margin: 24px; }

        body {
            color: #23313f;
            font-family: DejaVu Sans, sans-serif;
            font-size: 9px;
        }

        .heading {
            margin-bottom: 18px;
            padding-bottom: 12px;
            border-bottom: 1px solid #dfe7ea;
        }

        .brand {
            color: #426d77;
            font-size: 9px;
            font-weight: bold;
            letter-spacing: 1px;
            text-transform: uppercase;
        }

        h1 {
            margin: 7px 0 4px;
            font-size: 20px;
        }

        .meta, .footer { color: #71808d; font-size: 8px; }
        .count { float: right; color: #426d77; font-weight: bold; }

        table {
            width: 100%;
            border-collapse: collapse;
            table-layout: auto;
        }

        thead { display: table-header-group; }
        tr { page-break-inside: avoid; }

        th, td {
            padding: 6px 5px;
            border-bottom: 1px solid #e6ecef;
            text-align: left;
            vertical-align: top;
            overflow-wrap: anywhere;
        }

        th {
            color: #405c65;
            background: #edf3f4;
            font-size: 7px;
            font-weight: bold;
        }

        td { font-size: 7px; }
        .footer { margin-top: 16px; }
        .page-number:before { content: counter(page); }
    </style>
</head>
<body>
    <header class="heading">
        <span class="brand">{{ config('app.name', 'HR Management') }}</span>
        <span class="count">{{ count($rows) }} records</span>
        <h1>{{ $title }}</h1>
        <div class="meta">Period: {{ $period }} · Generated {{ $generatedAt }}</div>
    </header>

    @if (count($rows) > 0)
        <table>
            <thead>
                <tr>
                    @foreach ($headers as $header)
                        <th scope="col">{{ $header }}</th>
                    @endforeach
                </tr>
            </thead>
            <tbody>
                @foreach ($rows as $row)
                    <tr>
                        @foreach ($row as $value)
                            <td>{{ is_float($value) ? number_format($value, 2) : $value }}</td>
                        @endforeach
                    </tr>
                @endforeach
            </tbody>
        </table>
    @else
        <p>No records were found for this report period.</p>
    @endif

    <footer class="footer">Page <span class="page-number"></span></footer>
</body>
</html>
