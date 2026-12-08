



import { test, expect } from "@playwright/test";

test("health returns 200", async ({request}) =>{
    const response = await request.get('/health')
    await expect(response).toBeOK()
    const body = await response.json()
    expect(body).toEqual({status: 'ok'})
})