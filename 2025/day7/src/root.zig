const std = @import("std");

pub const File = struct {
    allocator: std.mem.Allocator,
    path: []const u8,
    lines: std.ArrayList([]u8),

    pub fn init(allocator: std.mem.Allocator, path: []const u8) !File {
        return File{
            .allocator = allocator,
            .path = path,
            .lines = .empty,
        };
    }

    pub fn deinit(self: *File) void {
        for (self.lines.items) |line| {
            self.allocator.free(line);
        }
        self.lines.deinit(self.allocator);
    }

    pub fn read(self: *File) !void {
        const file = try std.fs.cwd().openFile(self.path, .{});
        defer file.close();

        const buf_reader = try file.readToEndAlloc(self.allocator, 1024 * 1024);

        var currLine: std.ArrayList(u8) = .empty;
        defer currLine.deinit(self.allocator);
        for (buf_reader) |char| {
            if (char == '\n') {
                const clean = std.mem.trimRight(u8, currLine.items, "\r");
                const owned = try self.allocator.dupe(u8, clean);
                try self.lines.append(self.allocator, owned);
                currLine = .empty;
                continue;
            }
            try currLine.append(self.allocator, char);
        }
    }

    pub fn asSlice(self: *const File) [][]u8 {
        return self.lines.items;
    }
};
