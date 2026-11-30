import { useState } from 'react'
import {
  CloudOutlined,
  ClockCircleOutlined,
  LineChartOutlined,
  TableOutlined,
} from '@ant-design/icons'
import { Card, Table, Typography } from 'antd'

const compareValues = (left, right) => {
  const leftIsValid = Number.isFinite(left)
  const rightIsValid = Number.isFinite(right)

  if (!leftIsValid && !rightIsValid) return 0
  if (!leftIsValid) return -1
  if (!rightIsValid) return 1
  return left - right
}

function renderMeasurement(value, digits, unit, className) {
  if (value === '' || value === undefined) return ''
  if (value === null) {
    return <Typography.Text style={{ color: 'var(--brand-border)' }}>null</Typography.Text>
  }
  if (!Number.isFinite(value)) return <Typography.Text>NaN</Typography.Text>

  return (
    <Typography.Text className={className}>
      {`${value.toFixed(digits)} ${unit}`}
    </Typography.Text>
  )
}

export default function MeasurementsTable({ readings }) {
  const [page, setPage] = useState(1)
  const [sortState, setSortState] = useState({ columnKey: 'date', order: 'descend' })
  const sortDirections = ['ascend', 'descend', 'ascend']
  const columns = [
    {
      title: (
        <span className="measurement-column-title">
          <span className="measurement-column-label">Data / Hora</span>
          <ClockCircleOutlined className="measurement-column-icon" aria-hidden="true" />
        </span>
      ),
      key: 'date',
      width: '33%',
      sorter: (left, right) => {
        const leftTimestamp = left.timestamp == null ? Number.NaN : Date.parse(String(left.timestamp))
        const rightTimestamp = right.timestamp == null ? Number.NaN : Date.parse(String(right.timestamp))
        return compareValues(leftTimestamp, rightTimestamp)
      },
      sortDirections,
      sortOrder: sortState.columnKey === 'date' ? sortState.order : null,
      render: (_, reading) => {
        const timestamp = reading.timestamp == null ? Number.NaN : Date.parse(String(reading.timestamp))
        if (!Number.isFinite(timestamp)) {
          return <Typography.Text strong>{reading.timestamp === null ? 'null' : 'NaN'}</Typography.Text>
        }

        return (
          <div>
            <Typography.Text strong>{reading.labelHora}</Typography.Text>
            <br />
            <Typography.Text type="secondary">{reading.labelData}</Typography.Text>
          </div>
        )
      },
    },
    {
      title: (
        <span className="measurement-column-title">
          <span className="measurement-column-label">Nível</span>
          <LineChartOutlined className="measurement-column-icon" aria-hidden="true" />
        </span>
      ),
      dataIndex: 'level',
      key: 'level',
      width: '33%',
      sorter: (left, right) => compareValues(left.level, right.level),
      sortDirections,
      sortOrder: sortState.columnKey === 'level' ? sortState.order : null,
      render: (level) => renderMeasurement(level, 2, 'm', 'level-value'),
    },
    {
      title: (
        <span className="measurement-column-title">
          <span className="measurement-column-label">Chuva</span>
          <CloudOutlined className="measurement-column-icon" aria-hidden="true" />
        </span>
      ),
      dataIndex: 'rainfall',
      key: 'rainfall',
      width: '33%',
      sorter: (left, right) => compareValues(left.rainfall, right.rainfall),
      sortDirections,
      sortOrder: sortState.columnKey === 'rainfall' ? sortState.order : null,
      render: (rainfall) => renderMeasurement(rainfall, 1, 'mm/h', 'rainfall-value')
    }
  ]

  return (
    <Card
      className="measurements-table-card"
      title={
        <div>
          <span className="card-title"><TableOutlined />Consulta de Medições</span>
          <div><Typography.Text type="secondary">{readings.length} resultados</Typography.Text></div>
        </div>
      }
    >
      <Table
        rowKey="tableKey"
        columns={columns}
        dataSource={readings}
        onChange={(pagination, _, sorter, extra) => {
          if (extra.action === 'paginate') {
            setPage(pagination.current)
          } else if (extra.action === 'sort') {
            const activeSorter = Array.isArray(sorter) ? sorter[0] : sorter
            if (activeSorter?.columnKey && activeSorter.order) {
              setSortState({ columnKey: activeSorter.columnKey, order: activeSorter.order })
            }
            setPage(1)
          }
        }}
        locale={{
          emptyText: 'Nenhuma medição encontrada para os filtros selecionados.',
          sortTitle: 'Clique para ordenar',
          triggerAsc: 'Clique para ordenar em ordem crescente',
          triggerDesc: 'Clique para ordenar em ordem decrescente',
          cancelSort: 'Clique para remover ordenação',
        }}
        tableLayout="fixed"
        pagination={{
          current: page,
          pageSize: 10,
          total: readings.length,
          showSizeChanger: false,
          showTotal: (total, range) => `${range[0]}-${range[1]} de ${total}`,
        }}
      />
    </Card>
  )
}
