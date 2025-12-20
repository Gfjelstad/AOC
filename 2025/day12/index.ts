
import * as fs from "fs"

type Loc = {
  row: number,
  col: number
}
enum Rotations {
  Up,
  Right,
  Down,
  Left
}

class Grid {
  points: number[][]
  constructor() {
    this.points = []
  }
  hasPoint(loc: Loc): boolean {
    return this.points[loc.row]?.[loc.col] === -1
  }
  addPoint(loc: Loc, id: number): boolean {
    let rowOffset = 0
    if (loc.row > this.points.length - 1) {
      for (let i = this.points.length - 1; i <= loc.row; i++) {
        this.points.push([])
      }
    } else if (loc.row < 0) {
      for (let i = 0; i < 0 - loc.row; i++) {
        rowOffset = this.points.unshift([])
      }
    }
    if (loc.col > this.points[loc.row]!.length - 1) {
      for (let i = this.points[loc.row]!.length - 1; i <= loc.col; i++) {
        this.points[loc.row]!.push(-1)
      }
    } else if (loc.col < 0) {
      for (let i = 0; i < (0 - loc.col); i++) {
        rowOffset = this.points[loc.row]!.unshift(-1)
      }
    }
    if (this.points[loc.row]?.[loc.col] != -1) return false;
    this.points[loc.row]![loc.col] = id;
    return true
  }
  clone() {
    const grid = new Grid();
    grid.points = this.points.map(r => [...r])
    return grid
  }
  getNext() {
    return this.points.reduce((a, c, rowidx) => {
      c.forEach((col, colidx) => {
        if (this.points[rowidx]?.[colidx] !== -1) return
        a.push({ row: rowidx, col: colidx })
      })
      return a
    }, [] as Loc[])
  }
  addShape(shape: Shape, location: Loc, rotation: Rotations): null | Grid {
    const cloned = this.clone();

    const res = shape.doesFit(cloned, location, rotation)
    if (res) {
      return cloned;
    }
    return null

  }
  print() {
    let str = ""
    this.points.forEach(r => { r.forEach(c => str += +c + 1); str += "\n" })
    return str
  }
}

class Shape {
  parts: Loc[]
  id: number
  constructor(str: string) {
    const [num, cont] = str.split(":\n")
    this.id = +num!
    this.parts = []
    cont!.split("\n").map((row, rowidx) => {
      row.split("").map((char, colidx) => {
        if (char === "#") {
          this.parts.push({
            row: rowidx,
            col: colidx
          })
        }
      })
    })
    // console.log(this)
  }
  doesFit(grid: Grid, location: Loc, rotation: number): boolean {
    const rotateLoc = (pos: Loc, rot: Rotations): Loc => {
      const maxRow = Math.max(...this.parts.map(p => p.row))
      const maxCol = Math.max(...this.parts.map(p => p.col))
      switch (
      rot
      ) {
        case Rotations.Up:
          return pos
        case Rotations.Right:
          return {
            row: pos.col * -1 + maxCol,
            col: pos.row
          }

        case Rotations.Down:
          return {
            row: pos.row * -1 + maxRow,
            col: pos.col * -1 + maxCol
          }
        case Rotations.Left:
          return {
            row: pos.col,
            col: pos.row * -1 + maxRow
          }
      }
    }
    const locs = this.parts.map(p => {
      const newp = rotateLoc(p, rotation)
      newp.row += location.row
      newp.col += location.col
      return newp
    })
    for (let loc of locs) {
      if (!grid.addPoint(loc, this.id)) {
        return false
      }
    }
    return true
  }
}
const content = fs.readFileSync("./test.txt").toString()
// console.log(content)


const search = (bounds: [number, number], grid: Grid, locs: Loc[], shapes: Shape[]) => {
  // console.log("searching", printGrid(grid), shapes.map(s => s.id), locs)
  if (grid.points.length > bounds[0] && (grid.points[0]?.length ?? 0) > bounds[1]) return 0
  let foundcount = 0;
  if (shapes.length === 0) return 1
  for (let loc of locs) {
    let shapeidx = 0
    for (let shape of shapes) {
      for (let rotation = 0; rotation < 4; rotation++) {
        const newlocations = grid.addShape(shapesdef[shapeidx]!, loc, rotation)
        if (newlocations) {
          console.log(newlocations.print())
          const next = newlocations.getNext()
          // console.log("trying ", loc.row, loc.col, rotation, printGrid(trygrid), printGrid(grid))
          const newshapes = [...shapes.slice(0, shapeidx), ...shapes.slice(shapeidx + 1)]
          foundcount += search(bounds, newlocations, next, newshapes)
        }
      }
      shapeidx++;
    }
  }

  return foundcount
}

const shapesdef: Shape[] = []
const defs: {
  rows: number,
  cols: number,
  shapes: Shape[]
}[] = []

content.split("\n\n").forEach((part, idx) => {
  if (part.includes("#")) {
    shapesdef.push(new Shape(part))
    return
  }
  part.split("\n").forEach((s) => {
    if (!s.includes(":")) return
    const [def, shapestr] = s.split(": ")
    const [rows, cols] = def!.split("x").map(x => +x)
    const shapelist: Shape[] = []
    const sh = shapestr!.split(" ").map((n, idx) => {
      if (+n > 0) {
        for (let i = 0; i < +n; i++) {
          shapelist.push(shapesdef[idx]!)
        }
      }
    })
    defs.push({
      shapes: shapelist,
      cols: cols!,
      rows: rows!
    })
  })
})
let count = 0
// for (let def of defs) {
//   const grid = new Grid()
//   grid.points = Array.from({ length: def!.rows }, () => Array.from({ length: def!.cols }, () => -1))
//   count += search(grid, [{ row: 0, col: 0 }], def.shapes)
//   console.log("finished ", count)
// }
console.log(count)
const g = new Grid()
const res = g.addShape(shapesdef[4]!, { row: 0, col: 0 }, 0)
console.log(res?.print())


