



import { test, expect} from "@playwright/test";

const payload = {
        pickup_datetime: '2024-06-15T17:30:00',
        passenger_count: 1,
        vendor_id: 2,
        ratecode_id: 1,
        pickup_location_id: 161,
}
const max_trip_seconds = 14400 //cleaning.py line 32

const boundary_cases = [
    {field: 'passenger_count', value: 0, status: 422},
    {field: 'passenger_count', value: 1, status: 200},
    {field: 'passenger_count', value: 6, status: 200},
    {field: 'passenger_count', value: 7, status: 422},
    {field: 'ratecode_id', value: 0, status: 422},
    {field: 'ratecode_id', value: 1, status: 200},
    {field: 'ratecode_id', value: 5, status: 200},
    {field: 'ratecode_id', value: 6, status: 422},
    {field: 'pickup_location_id', value: 0, status: 422},
    {field: 'pickup_location_id', value: 1, status: 200},
    {field: 'pickup_location_id', value: 265, status: 200},
    {field: 'pickup_location_id', value: 266, status: 422},
    {field: 'vendor_id', value: 0, status: 422},
]

for (const row of boundary_cases) {
    test(`${row.field}, ${row.value}, ${row.status}`, async ({ request }) =>{
        test.fail(row.field === 'vendor_id', 'Known bug: no range check on vendor_id in serve.py')
        const response = await request.post('/predict', {data: {...payload, [row.field]: row.value}})
        expect(response.status()).toBe(row.status)
    })
}

test("predict returns a duration", async ({request}) =>{
    const response = await request.post('/predict', { data: payload })
    await expect(response).toBeOK()
    const body = await response.json()
    expect(Object.keys(body)).toEqual(['predicted_duration_sec'])
    expect(typeof body.predicted_duration_sec).toBe('number')
    expect(body.predicted_duration_sec).toBeGreaterThan(0)
    expect(body.predicted_duration_sec).toBeLessThanOrEqual(max_trip_seconds)
})

test('predict rejects missing passenger_count', async({request}) =>{
    const response = await request.post('/predict', {data: {...payload, passenger_count: undefined}})
    expect(response.status()).toBe(422)
    const body = await response.json()
    expect(body.detail[0].loc).toEqual(['body', 'passenger_count'])
    expect(body.detail[0].type).toBe('missing')
})


test('predict rejects non-number passenger_count', async({request}) =>{
    const response = await request.post('/predict', {data: {...payload, passenger_count: 'two'}})
    expect(response.status()).toBe(422)
    const body = await response.json()
    expect(body.detail[0].loc).toEqual(['body', 'passenger_count'])
    expect(body.detail[0].type).toBe('int_parsing')
})

test('same moment in two time zones predicts the same', async({request}) => {
    const new_york_response = await request.post('/predict', {data: {...payload, pickup_datetime: '2024-06-15T17:30:00-04:00'}})
    const new_york_body = await new_york_response.json()
    const new_york_utc_response = await request.post('/predict', {data: {...payload, pickup_datetime: '2024-06-15T21:30:00Z'}})
    const new_york_utc_body = await new_york_utc_response.json()
    expect(typeof new_york_body.predicted_duration_sec).toBe('number')
    expect(typeof new_york_utc_body.predicted_duration_sec).toBe('number')
    test.fail(true, 'Known bug: serve.py reads the hour without converting to New York time')
    expect(new_york_utc_body.predicted_duration_sec).toBe(new_york_body.predicted_duration_sec)
})