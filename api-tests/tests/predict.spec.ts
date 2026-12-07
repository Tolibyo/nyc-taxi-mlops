



import { test, expect } from "@playwright/test";

const payload = {
        pickup_datetime: '2024-06-15T17:30:00',
        passenger_count: 1,
        vendor_id: 2,
        ratecode_id: 1,
        pickup_location_id: 161,
}
const max_trip_seconds = 14400 //cleaning.py line 32

test("predict returns a duration", async ({request}) =>{
    const response = await request.post('/predict', { data: payload })
    await expect(response).toBeOK()
    const body = await response.json()
    expect(Object.keys(body)).toEqual(['predicted_duration_sec'])
    expect(typeof body.predicted_duration_sec).toBe('number')
    expect(body.predicted_duration_sec).toBeGreaterThan(0)
    expect(body.predicted_duration_sec).toBeLessThanOrEqual(max_trip_seconds)
})