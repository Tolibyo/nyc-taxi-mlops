



import { test, expect } from "@playwright/test";
import Ajv2020 from 'ajv/dist/2020';


const payload = {
        pickup_datetime: '2024-06-15T17:30:00',
        passenger_count: 1,
        vendor_id: 2,
        ratecode_id: 1,
        pickup_location_id: 161,
}

test('predict 200 matches the spec', async({request}) =>{
    const spec_response = await request.get('/openapi.json')
    const spec = await spec_response.json()
    const ajv = new Ajv2020({ strict:false })
    ajv.addSchema(spec, 'openapi')
    const ref = spec.paths['/predict'].post.responses['200'].content['application/json'].schema.$ref
    const validate = ajv.compile({ $ref: 'openapi' + ref })

    const predict_response = await request.post('/predict', {data: payload})
    const body = await predict_response.json()
    expect(validate(body), JSON.stringify(validate.errors)).toBe(true)
})