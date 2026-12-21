import TaskTitle from './TaskTitle'
import { formatDuration } from '../utils'

function Queue({ queue, drag, onDropQueue, onDropTrash, onRename }) {
  const { startDrag, endDrag, zoneProps, zoneClass } = drag

  return (
    <div className="queue-col">
      <div
        className={zoneClass('queue', 'queue')}
        {...zoneProps('queue')}
        onDrop={onDropQueue}
      >
        {queue.length === 0 && (
          <p className="hint">Сюда попадают новые задачи. Можно вернуть сюда задачу со шкалы.</p>
        )}

        {queue.map(task => (
          <div
            key={task.id}
            className={`task ${task.color}`}
            draggable
            onDragStart={e => {
              e.dataTransfer.setData('text/plain', task.id)
              e.dataTransfer.setData('offset', 0)
              e.dataTransfer.setDragImage(e.currentTarget, 0, 0)
              startDrag()
            }}
            onDragEnd={endDrag}
          >
            <TaskTitle title={task.title} onSave={text => onRename(task.id, text)} />
            {' '}({formatDuration(task.minutes)})
          </div>
        ))}
      </div>

      <div
        className={zoneClass('trash', 'trash')}
        {...zoneProps('trash')}
        onDrop={onDropTrash}
      >
        <span>🗑</span>
      </div>
    </div>
  )
}

export default Queue