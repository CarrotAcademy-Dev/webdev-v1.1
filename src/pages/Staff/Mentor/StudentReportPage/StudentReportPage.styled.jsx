import styled from 'styled-components';

export const StyledStudentReportPage = styled.div`
  padding: 1.5rem;
  max-width: 100%;
  margin: 0 auto;

  .header-section {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    align-items: flex-start;
    gap: 1rem;
    margin-bottom: 1.25rem;
  }

  .page-title {
    display: flex;
    align-items: center;
    gap: 0.75rem;
    font-size: 1.6rem;
    font-weight: 800;
    color: var(--chakra-colors-gray-800);
    margin: 0;

    [data-theme='dark'] & {
      color: var(--chakra-colors-whiteAlpha-900);
    }
  }

  .icon-badge {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 40px;
    height: 40px;
    border-radius: 12px;
    background: linear-gradient(135deg, #fe7743 0%, #e0531d 100%);
    color: #ffffff;
    font-size: 1.2rem;
    box-shadow: 0 4px 12px rgba(254, 119, 67, 0.28);
  }

  .page-subtitle {
    margin-top: 0.35rem;
    font-size: 0.9rem;
    color: var(--chakra-colors-gray-500);

    [data-theme='dark'] & {
      color: var(--chakra-colors-gray-400);
    }
  }

  .controls-bar {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 0.85rem;
    padding: 0.95rem 1.15rem;
    border-radius: 14px;
    background: #ffffff;
    border: 1px solid #e2e8f0;
    margin-bottom: 1rem;
    box-shadow: 0 2px 8px rgba(15, 23, 42, 0.04);

    [data-theme='dark'] & {
      background: #1a202c;
      border-color: #2d3748;
    }
  }

  .meta-group {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.75rem;
  }

  .action-group {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.6rem;
  }

  .table-wrapper {
    background: #ffffff;
    border: 1px solid #cbd5e1;
    border-radius: 14px;
    overflow: auto;
    max-height: calc(100vh - 280px);
    box-shadow: 0 4px 16px rgba(15, 23, 42, 0.05);

    [data-theme='dark'] & {
      background: #1a202c;
      border-color: #2d3748;
    }
  }

  .report-table {
    width: max-content;
    min-width: 100%;
    border-collapse: separate;
    border-spacing: 0;
    font-size: 0.8rem;
  }

  .report-table thead th {
    position: sticky;
    top: 0;
    z-index: 20;
    padding: 0.65rem 0.6rem;
    font-weight: 800;
    font-size: 0.76rem;
    text-align: center;
    white-space: nowrap;
    border-right: 1px solid #cbd5e1;
    border-bottom: 2px solid #94a3b8;
  }

  .report-table thead th.auto-col {
    background: #f6c445;
    color: #1a202c;
  }

  .report-table thead th.manual-col {
    background: #cbd5e1;
    color: #1e293b;

    [data-theme='dark'] & {
      background: #334155;
      color: #f8fafc;
    }
  }

  .report-table thead th.sticky-col-no {
    left: 0;
    z-index: 30;
    min-width: 48px;
  }

  .report-table thead th.sticky-col-name {
    left: 48px;
    z-index: 30;
    min-width: 190px;
  }

  .report-table tbody td {
    padding: 0.45rem 0.5rem;
    border-right: 1px solid #e2e8f0;
    border-bottom: 1px solid #e2e8f0;
    vertical-align: middle;
    background: #ffffff;

    [data-theme='dark'] & {
      background: #1a202c;
      border-color: #2d3748;
    }
  }

  .report-table tbody td.sticky-col-no {
    position: sticky;
    left: 0;
    z-index: 10;
    text-align: center;
    font-weight: 700;
    color: #64748b;
    background: #f8fafc;

    [data-theme='dark'] & {
      background: #171923;
    }
  }

  .report-table tbody td.sticky-col-name {
    position: sticky;
    left: 48px;
    z-index: 10;
    font-weight: 700;
    background: #f8fafc;
    border-right: 2px solid #cbd5e1;

    [data-theme='dark'] & {
      background: #171923;
      border-color: #4a5568;
    }
  }

  .report-table tbody td.readonly-cell {
    background: #fffbeb;
    font-weight: 600;
    text-align: center;
    white-space: nowrap;

    [data-theme='dark'] & {
      background: #232736;
    }
  }

  .report-table tbody td.input-cell {
    min-width: 140px;
  }

  .report-table tbody td.input-cell.wide {
    min-width: 210px;
  }

  .report-table tbody td.input-cell.narrow {
    min-width: 105px;
  }

  .empty-state {
    padding: 3rem 1.5rem;
    text-align: center;
    color: #64748b;
  }

  .spin-icon {
    animation: spin 1s linear infinite;
  }

  @keyframes spin {
    from {
      transform: rotate(0deg);
    }
    to {
      transform: rotate(360deg);
    }
  }
`;
