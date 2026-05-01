import { useMemo, useState } from 'react'
import './App.css'

const DEFAULT_ENDPOINT = 'http://localhost:8000/'

function makeRow(id) {
  return { id, key: '', value: '' }
}

function App() {
  const [rows, setRows] = useState([makeRow(1)])
  const [nextRowId, setNextRowId] = useState(2)
  const [endpoint, setEndpoint] = useState(DEFAULT_ENDPOINT)
  const [isSending, setIsSending] = useState(false)
  const [errors, setErrors] = useState({})
  const [result, setResult] = useState({
    ok: null,
    status: null,
    body: '',
    message: '',
  })

  const payloadPreview = useMemo(
    () =>
      JSON.stringify(
        rows.reduce((acc, row) => {
          if (row.key.trim() !== '') {
            acc[row.key] = row.value
          }
          return acc
        }, {}),
        null,
        2,
      ),
    [rows],
  )

  function addRow() {
    setRows((currentRows) => [...currentRows, makeRow(nextRowId)])
    setNextRowId((value) => value + 1)
  }

  function removeRow(id) {
    setRows((currentRows) => {
      if (currentRows.length === 1) {
        return currentRows
      }

      return currentRows.filter((row) => row.id !== id)
    })
    setErrors((currentErrors) => {
      const nextErrors = { ...currentErrors }
      delete nextErrors[id]
      return nextErrors
    })
  }

  function updateRow(id, field, value) {
    setRows((currentRows) =>
      currentRows.map((row) =>
        row.id === id
          ? {
              ...row,
              [field]: value,
            }
          : row,
      ),
    )
  }

  function validateRows() {
    const nextErrors = {}
    const keyToRowIds = {}

    for (const row of rows) {
      const rowErrors = []
      const trimmedKey = row.key.trim()

      if (!trimmedKey) {
        rowErrors.push('Key is required.')
      } else {
        if (!keyToRowIds[trimmedKey]) {
          keyToRowIds[trimmedKey] = []
        }
        keyToRowIds[trimmedKey].push(row.id)
      }

      if (rowErrors.length > 0) {
        nextErrors[row.id] = rowErrors.join(' ')
      }
    }

    Object.values(keyToRowIds).forEach((ids) => {
      if (ids.length > 1) {
        ids.forEach((id) => {
          nextErrors[id] = 'Duplicate keys are not allowed.'
        })
      }
    })

    setErrors(nextErrors)
    return Object.keys(nextErrors).length === 0
  }

  function buildPayload() {
    return rows.reduce((acc, row) => {
      acc[row.key.trim()] = row.value
      return acc
    }, {})
  }

  function resetForm() {
    setRows([makeRow(1)])
    setNextRowId(2)
    setErrors({})
    setResult({
      ok: null,
      status: null,
      body: '',
      message: '',
    })
  }

  async function handleSubmit(event) {
    event.preventDefault()

    if (!validateRows()) {
      return
    }

    setIsSending(true)
    setResult({ ok: null, status: null, body: '', message: '' })

    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(buildPayload()),
      })

      const rawText = await response.text()
      let normalizedBody = rawText

      try {
        normalizedBody = JSON.stringify(JSON.parse(rawText), null, 2)
      } catch {
        // Keep the response body as raw text when it is not JSON.
      }

      setResult({
        ok: response.ok,
        status: response.status,
        body: normalizedBody,
        message: response.ok ? 'Request sent successfully.' : 'Request failed.',
      })
    } catch (error) {
      setResult({
        ok: false,
        status: null,
        body: '',
        message:
          error instanceof Error ? error.message : 'Unexpected network error.',
      })
    } finally {
      setIsSending(false)
    }
  }

  return (
    <main className="app-shell">
      <section className="panel">
        <header className="panel-header">
          <p className="eyebrow">Auto Transaction</p>
          <h1>JSON Sender</h1>
          <p className="subtitle">
            Add fields, build JSON, and send it to your backend.
          </p>
        </header>

        <form onSubmit={handleSubmit} className="form-stack">
          <label className="endpoint-field">
            <span>Backend Endpoint</span>
            <input
              type="url"
              value={endpoint}
              onChange={(event) => setEndpoint(event.target.value)}
              required
              placeholder="http://localhost:8000/"
            />
          </label>

          <div className="rows">
            {rows.map((row) => (
              <div className="row" key={row.id}>
                <label>
                  <span>Key</span>
                  <input
                    type="text"
                    value={row.key}
                    onChange={(event) =>
                      updateRow(row.id, 'key', event.target.value)
                    }
                    placeholder="accountId"
                  />
                </label>
                <label>
                  <span>Value</span>
                  <input
                    type="text"
                    value={row.value}
                    onChange={(event) =>
                      updateRow(row.id, 'value', event.target.value)
                    }
                    placeholder="12345"
                  />
                </label>
                <button
                  type="button"
                  className="danger"
                  onClick={() => removeRow(row.id)}
                  disabled={rows.length === 1}
                >
                  Remove
                </button>
                {errors[row.id] ? <p className="error">{errors[row.id]}</p> : null}
              </div>
            ))}
          </div>

          <div className="actions">
            <button type="button" className="secondary" onClick={addRow}>
              Add field
            </button>
            <button type="button" className="ghost" onClick={resetForm}>
              Clear
            </button>
            <button type="submit" className="primary" disabled={isSending}>
              {isSending ? 'Sending...' : 'Send JSON'}
            </button>
          </div>
        </form>
      </section>

      <section className="panel output-grid">
        <article>
          <h2>Payload Preview</h2>
          <pre>{payloadPreview}</pre>
        </article>

        <article>
          <h2>Response</h2>
          <p className={`status ${result.ok === false ? 'bad' : 'good'}`}>
            {result.message || 'No request sent yet.'}
            {result.status ? ` HTTP ${result.status}` : ''}
          </p>
          <pre>{result.body || 'Response body will appear here.'}</pre>
        </article>
      </section>
    </main>
  )
}

export default App
