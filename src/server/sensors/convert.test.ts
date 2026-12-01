import { maToCelsius } from "./convert.ts";

const coldRoomProbe = { spanMinC: -20, spanMaxC: 80 };

describe("maToCelsius", () => {
  it("maps 4 mA to the bottom of the span", () => {
    expect(maToCelsius(4, coldRoomProbe)).toBe(-20);
  });

  it("maps 20 mA to the top of the span", () => {
    expect(maToCelsius(20, coldRoomProbe)).toBe(80);
  });

  it("is linear in between", () => {
    expect(maToCelsius(12, coldRoomProbe)).toBe(30);
    expect(maToCelsius(7.92, coldRoomProbe)).toBe(4.5);
  });
});
