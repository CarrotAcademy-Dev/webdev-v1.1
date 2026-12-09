import styled from 'styled-components';

export const StyledScheduleMentorPage = styled.div`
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
    padding: 1rem 1.15rem;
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

  .date-nav-group {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.5rem;
  }

  .filter-group {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.65rem;
  }

  .legend-bar {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.6rem 1rem;
    padding: 0.75rem 1rem;
    border-radius: 12px;
    background: #f8fafc;
    border: 1px solid #e2e8f0;
    margin-bottom: 1rem;

    [data-theme='dark'] & {
      background: #171923;
      border-color: #2d3748;
    }
  }

  .legend-title {
    font-size: 0.78rem;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.04em;
    color: #64748b;
    margin-right: 0.25rem;
  }

  .legend-chip {
    display: inline-flex;
    align-items: center;
    gap: 0.4rem;
    padding: 0.22rem 0.65rem;
    border-radius: 6px;
    font-size: 0.76rem;
    font-weight: 700;
    border: 1px solid rgba(15, 23, 42, 0.14);
  }

  .stats-row {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(170px, 1fr));
    gap: 0.85rem;
    margin-bottom: 1rem;
  }

  .stat-card {
    background: #ffffff;
    border: 1px solid #e2e8f0;
    border-radius: 12px;
    padding: 0.85rem 1rem;
    display: flex;
    flex-direction: column;
    gap: 0.2rem;

    [data-theme='dark'] & {
      background: #1a202c;
      border-color: #2d3748;
    }
  }

  .stat-label {
    font-size: 0.76rem;
    font-weight: 600;
    color: #718096;
  }

  .stat-value {
    font-size: 1.25rem;
    font-weight: 800;
    color: #1a202c;

    [data-theme='dark'] & {
      color: #f7fafc;
    }
  }

  .matrix-wrapper {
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

  .schedule-matrix {
    width: 100%;
    border-collapse: separate;
    border-spacing: 0;
    table-layout: fixed;
    min-width: 780px;
  }

  .schedule-matrix thead th {
    position: sticky;
    top: 0;
    z-index: 20;
    background: #333333;
    color: #ffffff;
    font-weight: 800;
    font-size: 0.92rem;
    letter-spacing: 0.03em;
    padding: 0.65rem 0.75rem;
    text-align: center;
    border-right: 1px solid #4a5568;
    border-bottom: 2px solid #1a202c;
    min-width: 245px;
  }

  .schedule-matrix thead th.time-col-header {
    left: 0;
    z-index: 30;
    width: 82px;
    min-width: 82px;
    max-width: 82px;
    background: #1f2937;
  }

  .schedule-matrix thead th.is-me {
    background: linear-gradient(135deg, #fe7743 0%, #c04819 100%);
  }

  .schedule-matrix tbody td.time-cell {
    position: sticky;
    left: 0;
    z-index: 10;
    width: 82px;
    min-width: 82px;
    max-width: 82px;
    background: #f1f5f9;
    color: #1e293b;
    font-weight: 800;
    font-size: 0.92rem;
    text-align: center;
    vertical-align: middle;
    border-right: 2px solid #cbd5e1;
    border-bottom: 1px solid #cbd5e1;
    padding: 0.75rem 0.35rem;

    [data-theme='dark'] & {
      background: #2d3748;
      color: #f8fafc;
      border-color: #4a5568;
    }
  }

  .schedule-matrix tbody td.slot-cell {
    vertical-align: top;
    padding: 6px;
    border-right: 1px solid #cbd5e1;
    border-bottom: 1px solid #cbd5e1;
    background: #fafafa;

    [data-theme='dark'] & {
      background: #171923;
      border-color: #2d3748;
    }
  }

  .class-block {
    border: 1px solid #475569;
    border-radius: 6px;
    overflow: hidden;
    margin-bottom: 6px;
    background: #ffffff;
    box-shadow: 0 1px 2px rgba(0, 0, 0, 0.05);

    &:last-child {
      margin-bottom: 0;
    }
  }

  .class-block-header {
    display: flex;
    align-items: stretch;
    font-size: 0.74rem;
    font-weight: 800;
    color: #ffffff;
    line-height: 1.25;
  }

  .room-cell {
    width: 52px;
    min-width: 52px;
    padding: 4px 5px;
    text-align: center;
    border-right: 1px solid rgba(255, 255, 255, 0.35);
    display: flex;
    align-items: center;
    justify-content: center;
    font-weight: 800;
  }

  .modul-cell {
    flex: 1;
    padding: 4px 7px;
    text-align: center;
    display: flex;
    align-items: center;
    justify-content: center;
    word-break: break-word;
  }

  .student-row {
    display: flex;
    align-items: stretch;
    font-size: 0.76rem;
    border-top: 1px solid rgba(15, 23, 42, 0.1);
    line-height: 1.3;
  }

  .lang-cell {
    width: 52px;
    min-width: 52px;
    padding: 4px 5px;
    text-align: center;
    font-weight: 700;
    font-size: 0.7rem;
    border-right: 1px solid rgba(15, 23, 42, 0.12);
    display: flex;
    align-items: center;
    justify-content: center;
  }

  .student-name-cell {
    flex: 1;
    padding: 4px 7px;
    font-weight: 600;
    word-break: break-word;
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
