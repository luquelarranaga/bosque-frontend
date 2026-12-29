import { useRef, useState } from "react";
import {
  FlatList,
  Image,
  ListRenderItem,
  NativeScrollEvent,
  NativeSyntheticEvent,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from "react-native";

export interface PlantCarouselImage {
  image_date: string;
  img_url: string;
}

interface PlantImageCarouselProps {
  images: PlantCarouselImage[];
}

const MAX_SLIDE_WIDTH = 500;

export function PlantImageCarousel({ images }: PlantImageCarouselProps) {
  const window = useWindowDimensions();
  // On short browser windows, leave room for the notes below the photo.
  const maxWidth =
    Platform.OS === "web"
      ? Math.min(MAX_SLIDE_WIDTH, window.height * 0.5)
      : MAX_SLIDE_WIDTH;
  const slideWidth = Math.min(window.width * 0.9, maxWidth);

  const listRef = useRef<FlatList<PlantCarouselImage>>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  const onScroll = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    const index = Math.round(event.nativeEvent.contentOffset.x / slideWidth);
    setActiveIndex(Math.max(0, Math.min(images.length - 1, index)));
  };

  const goTo = (index: number) => {
    listRef.current?.scrollToOffset({ offset: index * slideWidth });
  };

  const renderItem: ListRenderItem<PlantCarouselImage> = ({ item }) => (
    <View style={[styles.slide, { width: slideWidth }]}>
      <Image
        source={{ uri: item.img_url }}
        style={[styles.image, { width: slideWidth }]}
      />
    </View>
  );

  if (images.length === 0) {
    return null;
  }

  return (
    <View style={[styles.container, { width: slideWidth }]}>
      <FlatList
        // Start again at the first photo if the window is resized.
        key={slideWidth}
        ref={listRef}
        data={images}
        renderItem={renderItem}
        keyExtractor={(item) => item.img_url}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onScroll={onScroll}
        scrollEventThrottle={16}
        getItemLayout={(_, index) => ({
          length: slideWidth,
          offset: slideWidth * index,
          index,
        })}
      />
      {images.length > 1 && (
        <View style={styles.dots}>
          {Platform.OS === "web" && (
            <Pressable
              accessibilityLabel="Foto anterior"
              disabled={activeIndex === 0}
              onPress={() => goTo(activeIndex - 1)}
            >
              <Text style={styles.arrow}>‹</Text>
            </Pressable>
          )}
          {images.map((image, index) => (
            <View
              key={image.img_url}
              style={[styles.dot, index === activeIndex && styles.dotActive]}
            />
          ))}
          {Platform.OS === "web" && (
            <Pressable
              accessibilityLabel="Foto siguiente"
              disabled={activeIndex === images.length - 1}
              onPress={() => goTo(activeIndex + 1)}
            >
              <Text style={styles.arrow}>›</Text>
            </Pressable>
          )}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginTop: "1%",
  },
  slide: {
    alignItems: "center",
    padding: 5,
  },
  image: {
    resizeMode: "cover",
    aspectRatio: 1,
    borderRadius: 8,
    paddingHorizontal: "2.5%",
  },
  dots: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 6,
    marginTop: 8,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: "rgba(255,255,255,0.4)",
  },
  dotActive: {
    backgroundColor: "rgba(255,255,255,0.95)",
  },
  arrow: {
    color: "white",
    fontSize: 32,
    lineHeight: 32,
    paddingHorizontal: 12,
  },
});
