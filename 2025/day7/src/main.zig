const std = @import("std");
const day7 = @import("day7");

pub fn main() !void {
    var gp = std.heap.GeneralPurposeAllocator(.{ .safety = false }){};
    defer _ = gp.deinit();

    const alloc = gp.allocator();
    const cwd = try std.fs.cwd().realpathAlloc(alloc, ".");
    defer alloc.free(cwd);

    var file = try day7.File.init(alloc, "./test.txt");
    defer file.deinit();
    try file.read();

    var prev: std.ArrayList(u32) = .{};
    for (file.lines.items) |line| {
        std.debug.print("line:  {s}     |    ", .{line});
        for (prev.items) |it| {
            std.debug.print("{d},", .{it});
        }
        std.debug.print("\n", .{});

        var charIdx: u32 = 0;
        var splits: std.ArrayList(u32) = .empty;

        for (line) |char| {
            if (char == 'S') {
                try splits.append(alloc, charIdx);
            } else if (char != '.') {
                var found: bool = false;
                for (prev.items) |item| {
                    if (item == charIdx) {
                        found = true;
                        break;
                    }
                }
                if (!found) {
                    continue;
                }
                const before = charIdx - 1;
                const after = charIdx + 1;
                try splits.append(alloc, before);
                try splits.append(alloc, after);
            }
            charIdx = charIdx + 1;
        }
        prev = splits;
    }
}
