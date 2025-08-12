# Craigslist Post Extractor

This is a Deno script to extract the title, price, description, and all images from a Craigslist post.

## Usage

To run the script, you need to have Deno installed. You can find installation instructions [here](https://deno.land/manual/getting_started/installation).

Execute the script from your terminal, providing the Craigslist post URL as a command-line argument. Make sure to wrap the URL in quotes.

```sh
deno task start "YOUR_CRAIGSLIST_URL"
```

### Example

```sh
deno task start "https://newyork.craigslist.org/stn/gms/d/staten-island-down-sizing-sale/7859270357.html"
```

## Output

The script will create a new directory inside the `output` folder. The directory will be named with a timestamp and the title of the post, for example:

`output/2025-08-12_13-20-37_down_sizing_sale/`

Inside this folder, you will find:
- A text file (`.txt`) containing the post's URL, title, price, and description.
- All the images from the post, saved as `.jpg` files.

![Screenshot of Output Folder](./docs/image.png)
