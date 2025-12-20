package main

import (
	"fmt"
	"os"
	"strings"
)

func main() {
	data, err := os.ReadFile("./test.txt")
	if err != nil {
		return
	}
	str := strings.Split(string(data), "\r\n")

	fmt.Println(str)
}
